const assert = require("node:assert/strict");
const test = require("node:test");
const validate = require("../src/middleware/validate");
const {
  productoCreateSchema,
  productoIdParamsSchema,
  productoPatchSchema,
  productoSchema,
} = require("../src/schemas/producto.schema");

test("creation accepts defaulted fields and trims the product name", () => {
  const result = productoCreateSchema.safeParse({ nombre: "  Teclado  " });

  assert.equal(result.success, true);
  assert.deepEqual(result.data, { nombre: "Teclado" });
});

test("full update requires all product fields", () => {
  const result = productoSchema.safeParse({ nombre: "Teclado" });

  assert.equal(result.success, false);
  assert.deepEqual(
    result.error.issues.map((issue) => issue.path[0]).sort(),
    ["precio", "stock"],
  );
});

test("partial update requires at least one valid field", () => {
  assert.equal(productoPatchSchema.safeParse({ stock: 5 }).success, true);
  assert.equal(productoPatchSchema.safeParse({}).success, false);
  assert.equal(productoPatchSchema.safeParse({ stock: -1 }).success, false);
});

test("validation returns structured field errors and parsed body", () => {
  const middleware = validate(productoCreateSchema);
  const invalidResponse = {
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

  middleware(
    { body: { nombre: " " } },
    invalidResponse,
    () => assert.fail("Invalid data must not continue"),
  );
  assert.equal(invalidResponse.statusCode, 400);
  assert.equal(invalidResponse.body.details[0].field, "nombre");

  const emptyPatchResponse = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  validate(productoPatchSchema)(
    { body: {} },
    emptyPatchResponse,
    () => assert.fail("Empty updates must not continue"),
  );
  assert.equal(emptyPatchResponse.body.details[0].field, "_root");

  const request = { body: { nombre: "  Teclado  " } };
  middleware(request, {}, (error) => assert.ifError(error));
  assert.deepEqual(request.body, { nombre: "Teclado" });
});

test("product IDs must be positive safe integers", () => {
  assert.equal(productoIdParamsSchema.safeParse({ id: "12" }).data.id, 12);
  assert.equal(productoIdParamsSchema.safeParse({ id: "0" }).success, false);
  assert.equal(productoIdParamsSchema.safeParse({ id: "9007199254740992" }).success, false);
});
