const assert = require("node:assert/strict");
const test = require("node:test");

process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";

const { createCancellationHandler } = require("../src/controllers/pagos.controllers");
const { anulacion } = require("../src/schemas/pago.schema");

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

test("cancellation atomically marks a registered payment and records audit data", async () => {
  let updateArgs;
  const handler = createCancellationHandler({
    pago: {
      updateMany: async (args) => { updateArgs = args; return { count: 1 }; },
      findUnique: async () => ({
        id: 7n,
        estado: "ANULADO",
        anuladoPorId: 4n,
        motivoAnulacion: "Pago duplicado",
      }),
    },
  });
  const res = response();

  await handler(
    {
      params: { id: "7" },
      body: anulacion.parse({ anuladoPorId: "4", motivoAnulacion: "Pago duplicado" }),
    },
    res,
    assert.fail,
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.id, "7");
  assert.equal(updateArgs.where.id, 7n);
  assert.equal(updateArgs.where.estado, "REGISTRADO");
  assert.equal(updateArgs.data.estado, "ANULADO");
  assert.equal(updateArgs.data.anuladoPorId, 4n);
  assert.ok(updateArgs.data.anuladoEn instanceof Date);
});

test("cancellation returns conflict for an already cancelled payment", async () => {
  const handler = createCancellationHandler({
    pago: {
      updateMany: async () => ({ count: 0 }),
      findUnique: async () => ({ id: 7n, estado: "ANULADO" }),
    },
  });
  const res = response();

  await handler(
    {
      params: { id: "7" },
      body: anulacion.parse({ anuladoPorId: "4", motivoAnulacion: "Duplicado" }),
    },
    res,
    assert.fail,
  );

  assert.equal(res.statusCode, 409);
});
