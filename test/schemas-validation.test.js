const assert = require("node:assert/strict");
const test = require("node:test");

process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";

const validate = require("../src/middleware/validate");
const producto = require("../src/schemas/producto.schema");
const cliente = require("../src/schemas/cliente.schema");
const rol = require("../src/schemas/rol.schema");
const usuario = require("../src/schemas/usuario.schema");
const socio = require("../src/schemas/socio.schema");
const plan = require("../src/schemas/plan.schema");
const membresia = require("../src/schemas/membresia.schema");
const pago = require("../src/schemas/pago.schema");
const { paginationQuerySchema } = require("../src/schemas/common.schema");
const { createMembresiaHandlers } = require("../src/controllers/membresias.controllers");
const {
  createCrudHandlers,
  createListHandler,
  parseListQuery,
} = require("../src/controllers/helpers");

function response() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("product schemas handle create defaults, full updates, and nonempty patches", () => {
  const created = producto.create.safeParse({ nombre: "  Teclado  " });
  assert.equal(created.success, true);
  assert.deepEqual(created.data, { nombre: "Teclado" });
  assert.equal(producto.update.safeParse({ nombre: "Teclado" }).success, false);
  assert.equal(producto.patch.safeParse({ stock: 5 }).success, true);
  assert.equal(producto.patch.safeParse({}).success, false);
  assert.equal(producto.patch.safeParse({ stock: -1 }).success, false);
  assert.equal(producto.idParams.safeParse({ id: "9007199254740992" }).success, false);
});

test("resource schemas validate and convert Prisma-facing values", () => {
  assert.ok(cliente.create.parse({
    nombre: "Ana",
    fecha: "2026-12-03",
    createdAt: "2026-12-03T08:30:00.000Z",
  }).fecha instanceof Date);
  assert.equal(rol.create.parse({ nombre: "ADMIN" }).nombre, "ADMIN");
  assert.equal(usuario.create.parse({ rolId: "12" }).rolId, 12n);
  assert.equal(socio.create.parse({ nombre: "  Ana Lopez  " }).nombre, "Ana Lopez");
  assert.equal(socio.update.safeParse({ nombre: "Ana Lopez" }).success, true);
  assert.equal(socio.patch.safeParse({ nombre: "Ana Lopez" }).success, true);
  assert.equal(socio.patch.safeParse({}).success, false);
  assert.equal(plan.create.parse({
    nombre: "Mensual",
    precio: 29.99,
    duracionDias: 30,
  }).precio, "29.99");
  assert.equal(membresia.create.parse({
    socioId: "1",
    planId: "2",
    fechaInicio: "2026-12-03",
    fechaFin: "2027-01-02",
    precioPagado: "29.99",
  }).planId, 2n);
});

test("payment schemas reserve cancellation fields for the cancellation operation", () => {
  const input = {
    socioId: "1",
    membresiaId: "2",
    monto: "30.00",
    metodo: "EFECTIVO",
    registradoPorId: "3",
  };
  assert.equal(pago.create.parse(input).socioId, 1n);
  assert.equal(pago.create.safeParse({ ...input, estado: "ANULADO" }).success, false);
  assert.equal(pago.patch.safeParse({ motivoAnulacion: "ajuste" }).success, false);
  assert.equal(pago.anulacion.safeParse({ anuladoPorId: "4" }).success, false);
  assert.equal(pago.anulacion.safeParse({
    anuladoPorId: "4",
    motivoAnulacion: "Pago duplicado",
  }).data.anuladoPorId, 4n);
});

test("validation middleware returns structured details and stores parsed data", () => {
  const middleware = validate(producto.create);
  const invalidResponse = response();
  middleware(
    { body: { nombre: " " } },
    invalidResponse,
    () => assert.fail("Invalid data must not continue"),
  );
  assert.equal(invalidResponse.statusCode, 400);
  assert.equal(invalidResponse.body.details[0].field, "nombre");

  const request = { body: { nombre: "  Teclado  " } };
  middleware(request, {}, (error) => assert.ifError(error));
  assert.deepEqual(request.body, { nombre: "Teclado" });
});

test("pagination schema and handler reject invalid values and return metadata", async () => {
  assert.equal(paginationQuerySchema.safeParse({ page: "2", limit: "10" }).success, true);
  assert.equal(paginationQuerySchema.safeParse({ limit: "101" }).success, false);
  assert.deepEqual(parseListQuery({ page: "2", limit: "10" }), {
    page: 2,
    limit: 10,
    skip: 10,
  });

  let findManyArgs;
  const handler = createListHandler({
    producto: {
      findMany: async (args) => {
        findManyArgs = args;
        return [{ id: 8n, nombre: "Teclado" }];
      },
      count: async () => 21,
    },
  }, "producto");
  const res = response();

  await handler({ query: { page: "2", limit: "10" } }, res, assert.fail);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    data: [{ id: "8", nombre: "Teclado" }],
    meta: {
      page: 2,
      limit: 10,
      total: 21,
      totalPages: 3,
    },
  });
  assert.deepEqual(findManyArgs, {
    skip: 10,
    take: 10,
    orderBy: { id: "asc" },
  });
});

test("product list filters validate and constrain both rows and totals", async () => {
  assert.equal(producto.listQuery.safeParse({
    nombre: "Teclado",
    minPrecio: "10.00",
    maxPrecio: "30",
  }).success, true);
  assert.equal(producto.listQuery.safeParse({
    minPrecio: "31",
    maxPrecio: "30",
  }).success, false);
  assert.equal(producto.listQuery.safeParse({ minPrecio: "1e6" }).success, false);
  assert.equal(producto.listQuery.safeParse({ maxPrecio: "9".repeat(400) }).success, false);
  assert.equal(producto.listQuery.safeParse({ desconocido: "x" }).success, false);

  let findManyArgs;
  let countArgs;
  const handler = createListHandler({
    producto: {
      findMany: async (args) => {
        findManyArgs = args;
        return [];
      },
      count: async (args) => {
        countArgs = args;
        return 0;
      },
    },
  }, "producto", {
    buildWhere: ({ nombre, minPrecio, maxPrecio }) => ({
      ...(nombre ? { nombre: { contains: nombre, mode: "insensitive" } } : {}),
      precio: { gte: Number(minPrecio), lte: Number(maxPrecio) },
    }),
  });
  const res = response();

  await handler({
    query: { nombre: "Teclado", minPrecio: "10", maxPrecio: "30" },
  }, res, assert.fail);

  assert.deepEqual(findManyArgs.where, {
    nombre: { contains: "Teclado", mode: "insensitive" },
    precio: { gte: 10, lte: 30 },
  });
  assert.deepEqual(countArgs, { where: findManyArgs.where });
  assert.deepEqual(res.body.meta, {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
});

test("membership list filters by related socio and plan name", async () => {
  assert.equal(membresia.listQuery.safeParse({
    page: "1",
    limit: "5",
    socioId: "12",
    planNombre: "Mensual",
  }).success, true);
  assert.equal(membresia.listQuery.safeParse({ socioId: "0" }).success, false);
  assert.equal(membresia.listQuery.safeParse({
    socioId: "9223372036854775808",
  }).success, false);
  assert.equal(membresia.listQuery.safeParse({ planNombre: " " }).success, false);
  assert.equal(membresia.listQuery.safeParse({ desconocido: "x" }).success, false);

  let findManyArgs;
  let countArgs;
  const handlers = createMembresiaHandlers({
    membresia: {
      findMany: async (args) => {
        findManyArgs = args;
        return [];
      },
      count: async (args) => {
        countArgs = args;
        return 0;
      },
    },
  });
  const res = response();

  await handlers.listar({
    query: {
      page: "9999",
      limit: "5",
      socioId: "12",
      planNombre: " Mensual ",
    },
  }, res, assert.fail);

  const where = {
    socioId: 12n,
    plan: {
      is: {
        nombre: { contains: "Mensual", mode: "insensitive" },
      },
    },
  };
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, {
    data: [],
    meta: { page: 9999, limit: 5, total: 0, totalPages: 0 },
  });
  assert.deepEqual(findManyArgs, {
    skip: 49990,
    take: 5,
    orderBy: { id: "asc" },
    where,
    include: { socio: true, plan: true },
  });
  assert.deepEqual(countArgs, { where });
});

test("CRUD handlers return related records when configured", async () => {
  const include = { socio: true, plan: true };
  const database = {
    membresia: {
      findMany: async (args) => {
        assert.deepEqual(args.include, include);
        return [{
          id: 1n,
          socio: { id: 2n },
          plan: { id: 3n, nombre: "Mensual" },
        }];
      },
      count: async () => 1,
      findUnique: async (args) => {
        assert.deepEqual(args, { where: { id: 1n }, include });
        return {
          id: 1n,
          socio: { id: 2n },
          plan: { id: 3n, nombre: "Mensual" },
        };
      },
    },
  };
  const handlers = createCrudHandlers(database, "membresia", "bigint", { include });
  const listResponse = response();
  const detailResponse = response();

  await handlers.listar({ query: {} }, listResponse, assert.fail);
  await handlers.obtener({ params: { id: "1" } }, detailResponse, assert.fail);

  assert.equal(listResponse.body.data[0].socio.id, "2");
  assert.equal(listResponse.body.data[0].plan.id, "3");
  assert.equal(detailResponse.body.socio.id, "2");
  assert.equal(detailResponse.body.plan.id, "3");
});
