const assert = require("node:assert/strict");
const test = require("node:test");

process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET = "test-secret";

const { createAuthHandlers } = require("../src/controllers/auth.controllers");
const authenticate = require("../src/middleware/auth");
const soloAdmin = require("../src/middleware/solo-admin");
const { loginSchema, registroSchema } = require("../src/schemas/auth.schema");
const jwt = require("jsonwebtoken");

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

const fakeCrypto = {
  bcrypt: {
    hash: async (password, rounds) => `hashed:${password}:${rounds}`,
    compare: async (password, hash) => hash === `hashed:${password}:10`,
  },
  jwt: {
    sign: (payload, secret, options) =>
      `${payload.sub}:${secret}:${options.expiresIn}`,
  },
};

test("auth schemas normalize email and reject client-selected roles", () => {
  assert.deepEqual(
    registroSchema.parse({
      nombre: "  Ana Lopez ",
      email: " ANA@EXAMPLE.COM ",
      password: "password123",
    }),
    {
      nombre: "Ana Lopez",
      email: "ana@example.com",
      password: "password123",
    },
  );
  assert.equal(registroSchema.safeParse({
    nombre: "Ana Lopez",
    email: "ana@example.com",
    password: "password123",
    rol: "admin",
  }).success, false);
  assert.equal(loginSchema.safeParse({ email: "bad", password: "x" }).success, false);
});

test("registration hashes the password and never returns it", async () => {
  let createArgs;
  const handlers = createAuthHandlers({
    cuenta: {
      create: async (args) => {
        createArgs = args;
        return {
          id: 8n,
          nombre: args.data.nombre,
          email: args.data.email,
          password: args.data.password,
          rol: "usuario",
        };
      },
    },
  }, fakeCrypto);
  const res = response();

  await handlers.registrar({
    body: registroSchema.parse({
      nombre: "Ana Lopez",
      email: "ana@example.com",
      password: "password123",
    }),
  }, res, assert.fail);

  assert.equal(res.statusCode, 201);
  assert.equal(createArgs.data.password, "hashed:password123:10");
  assert.equal(createArgs.data.rol, undefined);
  assert.equal(res.body.cuenta.id, "8");
  assert.equal("password" in res.body.cuenta, false);
  assert.equal(res.body.token, "8:test-secret:2h");
});

test("login rejects invalid credentials without disclosing whether the email exists", async () => {
  const handlers = createAuthHandlers({
    cuenta: {
      findUnique: async () => null,
    },
  }, fakeCrypto);
  const res = response();

  await handlers.iniciarSesion({
    body: loginSchema.parse({ email: "ana@example.com", password: "wrongpass" }),
  }, res, assert.fail);

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { error: "Credenciales inválidas." });
});

test("login returns an account and token for valid credentials", async () => {
  let lookupArgs;
  const handlers = createAuthHandlers({
    cuenta: {
      findUnique: async (args) => {
        lookupArgs = args;
        return {
          id: 8n,
          nombre: "Ana Lopez",
          email: "ana@example.com",
          password: "hashed:password123:10",
          rol: "usuario",
        };
      },
    },
  }, fakeCrypto);
  const res = response();

  await handlers.iniciarSesion({
    body: loginSchema.parse({ email: "ANA@example.com", password: "password123" }),
  }, res, assert.fail);

  assert.deepEqual(lookupArgs, { where: { email: "ana@example.com" } });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.token, "8:test-secret:2h");
  assert.equal("password" in res.body.cuenta, false);
});

test("profile loads only public account fields for the authenticated subject", async () => {
  let lookupArgs;
  const handlers = createAuthHandlers({
    cuenta: {
      findUnique: async (args) => {
        lookupArgs = args;
        return {
          id: 8n,
          nombre: "Ana Lopez",
          email: "ana@example.com",
          rol: "usuario",
        };
      },
    },
  }, fakeCrypto);
  const res = response();

  await handlers.perfil({ usuario: { sub: "8" } }, res, assert.fail);

  assert.deepEqual(lookupArgs, {
    where: { id: 8n },
    select: { id: true, nombre: true, email: true, rol: true },
  });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.cuenta, {
    id: "8",
    nombre: "Ana Lopez",
    email: "ana@example.com",
    rol: "usuario",
  });
});

test("auth endpoints return an explicit service error when JWT_SECRET is missing", async () => {
  const originalSecret = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  const handlers = createAuthHandlers({
    cuenta: {
      create: async () => assert.fail("Must not create a record without a signing secret"),
    },
  }, fakeCrypto);
  const res = response();

  await handlers.registrar({
    body: { nombre: "Ana Lopez", email: "ana@example.com", password: "password123" },
  }, res, assert.fail);

  if (originalSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalSecret;
  }
  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, { error: "La autenticación no está configurada." });
});

test("authentication middleware accepts a valid Bearer token and rejects invalid ones", () => {
  process.env.JWT_SECRET = "test-secret";
  const token = jwt.sign({ sub: "8", rol: "usuario" }, process.env.JWT_SECRET);
  let nextCalled = false;
  const req = { headers: { authorization: `Bearer ${token}` } };

  authenticate(req, response(), () => { nextCalled = true; });

  assert.equal(nextCalled, true);
  assert.equal(req.usuario.sub, "8");

  const res = response();
  authenticate(
    { headers: { authorization: "Bearer invalid" } },
    res,
    assert.fail,
  );
  assert.equal(res.statusCode, 401);
});

test("authentication middleware rejects expired tokens", () => {
  const token = jwt.sign(
    { sub: "8", rol: "usuario" },
    process.env.JWT_SECRET,
    { expiresIn: "-1s" },
  );
  const res = response();

  authenticate(
    { headers: { authorization: `Bearer ${token}` } },
    res,
    assert.fail,
  );

  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, { error: "Token inválido o expirado." });
});

test("only administrators pass the administrator authorization middleware", () => {
  let nextCalled = false;
  soloAdmin({ usuario: { rol: "admin" } }, response(), () => { nextCalled = true; });
  assert.equal(nextCalled, true);

  const res = response();
  soloAdmin({ usuario: { rol: "usuario" } }, res, assert.fail);
  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, { error: "Se requieren permisos de administrador." });
});
