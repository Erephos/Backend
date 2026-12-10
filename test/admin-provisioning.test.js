const assert = require("node:assert/strict");
const test = require("node:test");

process.env.DATABASE_URL =
  process.env.DATABASE_URL || "postgresql://test:test@localhost:5432/test";

const { createAdminAccount } = require("../src/lib/admin-provisioning");

test("admin provisioning hashes the password and assigns the privileged role", async () => {
  let createArgs;
  const account = await createAdminAccount({
    cuenta: {
      create: async (args) => {
        createArgs = args;
        return { id: 3n, nombre: "Ana Lopez", email: "ana@example.com", rol: "admin" };
      },
    },
  }, {
    hash: async (password, rounds) => `hashed:${password}:${rounds}`,
  }, {
    nombre: "Ana Lopez",
    email: "ANA@example.com",
    password: "admin-password",
  });

  assert.deepEqual(account, {
    id: 3n,
    nombre: "Ana Lopez",
    email: "ana@example.com",
    rol: "admin",
  });
  assert.deepEqual(createArgs, {
    data: {
      nombre: "Ana Lopez",
      email: "ana@example.com",
      password: "hashed:admin-password:10",
      rol: "admin",
    },
    select: { id: true, nombre: true, email: true, rol: true },
  });
});

test("admin provisioning rejects invalid input and client-selected roles", async () => {
  await assert.rejects(
    createAdminAccount({ cuenta: { create: assert.fail } }, { hash: assert.fail }, {
      nombre: "Ana",
      email: "ana@example.com",
      password: "password123",
      rol: "usuario",
    }),
    /Datos de administrador inválidos/,
  );
});
