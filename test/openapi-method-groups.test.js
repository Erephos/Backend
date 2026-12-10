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
  assert.deepEqual(openapi.paths["/api/productos/{id}"].delete.responses["403"], {
    description: "Se requieren permisos de administrador",
  });
  for (const method of ["put", "patch", "delete"]) {
    assert.deepEqual(openapi.paths["/api/membresias/{id}"][method].responses["403"], {
      description: "Se requieren permisos de administrador",
    });
  }
  assert.equal(openapi.paths["/api/auth/login"].post.security, undefined);
  assert.equal(openapi.components.securitySchemes.bearerAuth.bearerFormat, "JWT");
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
