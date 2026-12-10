const assert = require("node:assert/strict");
const test = require("node:test");
const permitir = require("../src/middleware/permitir");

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

test("permission middleware returns 401 when no authenticated user is present", () => {
  const res = response();
  permitir("admin")({}, res, assert.fail);

  assert.equal(res.statusCode, 401);
});

test("permission middleware returns 403 when the user role is not permitted", () => {
  const res = response();
  permitir("admin")({ usuario: { rol: "usuario" } }, res, assert.fail);

  assert.equal(res.statusCode, 403);
});

test("permission middleware allows an administrator to reach the endpoint", () => {
  const res = response();
  permitir("admin")({ usuario: { rol: "admin" } }, res, () => {
    res.status(200).json({ ok: true });
  });

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true });
});

test("permission middleware accepts multiple allowed roles", () => {
  const res = response();
  permitir("admin", "editor")({ usuario: { rol: "editor" } }, res, () => {
    res.status(200).json({ ok: true });
  });

  assert.equal(res.statusCode, 200);
});

test("permission middleware requires at least one valid role", () => {
  assert.throws(() => permitir(), {
    name: "TypeError",
    message: "Se requiere al menos un rol válido.",
  });
  assert.throws(() => permitir(""), TypeError);
});
