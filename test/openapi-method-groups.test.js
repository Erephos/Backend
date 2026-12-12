const assert = require("node:assert/strict");
const test = require("node:test");
const openapi = require("../docs/openapi");

test("Swagger groups CRUD operations by resource", () => {
  const resources = {
    clientes: "Clientes",
    roles: "Roles",
    usuarios: "Usuarios",
    socios: "Socios",
    planes: "Planes",
    membresias: "Membresías",
    pagos: "Pagos",
    productos: "Productos",
  };
  const collectionMethods = ["get", "post"];
  const itemMethods = ["get", "put", "patch", "delete"];

  for (const [resource, tag] of Object.entries(resources)) {
    for (const [path, methods] of [
      [`/api/${resource}`, collectionMethods],
      [`/api/${resource}/{id}`, itemMethods],
    ]) {
      for (const method of methods) {
        assert.deepEqual(
          openapi.paths[path][method].tags,
          [tag],
          `Expected ${method.toUpperCase()} ${path} under ${tag}`,
        );
      }
    }
  }

  assert.deepEqual(openapi.paths["/api/health"].get.tags, ["Sistema"]);
  assert.deepEqual(openapi.paths["/api/auth/login"].post.tags, ["Autenticación"]);
  assert.deepEqual(openapi.paths["/api/pagos/{id}/anular"].post.tags, ["Pagos"]);
});

test("Swagger documents paginated lists and dedicated payment cancellation", () => {
  const productos = openapi.paths["/api/productos"].get;
  assert.deepEqual(productos.parameters.map((parameter) => parameter.name), [
    "page",
    "limit",
    "nombre",
    "minPrecio",
    "maxPrecio",
  ]);
  assert.deepEqual(
    productos.responses["200"].content["application/json"].schema,
    { $ref: "#/components/schemas/PaginatedProductos" },
  );
  assert.deepEqual(
    openapi.components.schemas.PaginatedProductos.properties.meta,
    { $ref: "#/components/schemas/PaginationMeta" },
  );
  assert.deepEqual(
    openapi.components.schemas.MembresiaResource.properties.socio,
    { $ref: "#/components/schemas/SocioResource" },
  );
  assert.deepEqual(
    openapi.components.schemas.MembresiaResource.properties.plan,
    { $ref: "#/components/schemas/PlanResource" },
  );
  assert.ok(openapi.paths["/api/socios/{id}"].put);
  assert.ok(openapi.paths["/api/socios/{id}"].patch);
  assert.deepEqual(openapi.components.schemas.SocioInput.required, ["nombre"]);
  assert.ok(openapi.paths["/api/ready"].get.responses["503"]);

  const cancellation = openapi.paths["/api/pagos/{id}/anular"].post;
  assert.deepEqual(cancellation.requestBody.content["application/json"].schema.required, [
    "anuladoPorId",
    "motivoAnulacion",
  ]);
  assert.equal(openapi.components.schemas.PagoInput.properties.estado, undefined);
  assert.deepEqual(openapi.components.schemas.PagoResource.properties.estado.enum, [
    "REGISTRADO",
    "ANULADO",
  ]);
  assert.equal(openapi.paths["/api/productos"].get.security, undefined);
  assert.deepEqual(openapi.paths["/api/productos"].post.security, [{ bearerAuth: [] }]);
  assert.equal(
    openapi.paths["/api/productos/{id}"].delete.responses["403"].description,
    "Se requieren permisos de administrador",
  );
  assert.deepEqual(
    openapi.paths["/api/productos/{id}"].delete.responses["403"].content[
      "application/json"
    ].example,
    { error: "No tienes permisos para realizar esta acción." },
  );
  for (const method of ["put", "patch", "delete"]) {
    assert.equal(
      openapi.paths["/api/membresias/{id}"][method].responses["403"].description,
      "Se requieren permisos de administrador",
    );
  }
  assert.equal(openapi.paths["/api/auth/login"].post.security, undefined);
  assert.equal(openapi.components.securitySchemes.bearerAuth.bearerFormat, "JWT");
});

test("Swagger operations document request/success examples and error responses", () => {
  const methods = new Set(["get", "post", "put", "patch", "delete"]);

  for (const [path, pathItem] of Object.entries(openapi.paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!methods.has(method)) continue;

      assert.ok(operation.responses["500"], `${method.toUpperCase()} ${path} documents 500`);
      assert.ok(
        Object.keys(operation.responses).some((status) => Number(status) >= 400),
        `${method.toUpperCase()} ${path} documents an error response`,
      );

      for (const [status, response] of Object.entries(operation.responses)) {
        if (Number(status) >= 400) {
          assert.ok(
            response.content?.["application/json"]?.example,
            `${method.toUpperCase()} ${path} ${status} has an error example`,
          );
        }
        if (Number(status) >= 200 && Number(status) < 300 && status !== "204") {
          assert.ok(
            Object.values(response.content || {}).some(
              (media) => media.example !== undefined || media.examples !== undefined,
            ),
            `${method.toUpperCase()} ${path} ${status} has a success example`,
          );
        }
      }

      if (operation.requestBody) {
        assert.ok(
          Object.values(operation.requestBody.content || {}).some(
            (media) => media.example !== undefined || media.examples !== undefined,
          ),
          `${method.toUpperCase()} ${path} has a request example`,
        );
      }
    }
  }
});

test("Swagger protects all non-public operations and documents permission errors", () => {
  const publicPaths = new Set([
    "/api/health",
    "/api/ready",
    "/api/auth/registro",
    "/api/auth/register",
    "/api/auth/login",
    "/api/saludo",
    "/api/yo",
    "/api/edad/{anio}",
  ]);
  const methods = new Set(["get", "post", "put", "patch", "delete"]);

  for (const [path, pathItem] of Object.entries(openapi.paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!methods.has(method)) continue;
      const isPublicRead = path.startsWith("/api/productos") && method === "get";
      const shouldBeProtected = !publicPaths.has(path) && !isPublicRead;
      assert.equal(
        Boolean(operation.security?.some((scheme) => scheme.bearerAuth)),
        shouldBeProtected,
        `${method.toUpperCase()} ${path} has correct security`,
      );
      if (shouldBeProtected) {
        assert.ok(operation.responses["401"], `${method.toUpperCase()} ${path} documents 401`);
        assert.ok(operation.responses["503"], `${method.toUpperCase()} ${path} documents 503`);
      }
      if (["put", "patch", "delete"].includes(method) && shouldBeProtected) {
        assert.ok(operation.responses["403"], `${method.toUpperCase()} ${path} documents 403`);
      }
    }
  }
});

test("Swagger documents membership pagination and relation/text filters", () => {
  const parameters = openapi.paths["/api/membresias"].get.parameters;
  assert.deepEqual(
    parameters.map((parameter) => parameter.name),
    ["page", "limit", "socioId", "planNombre"],
  );
  assert.equal(
    parameters.find((parameter) => parameter.name === "socioId").in,
    "query",
  );
  assert.equal(
    parameters.find((parameter) => parameter.name === "planNombre").in,
    "query",
  );
});
