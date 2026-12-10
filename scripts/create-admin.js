require("dotenv").config();

const bcrypt = require("bcryptjs");
const { createAdminAccount } = require("../src/lib/admin-provisioning");

async function main() {
  const input = {
    nombre: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  };
  if (Object.values(input).some((value) => !value)) {
    throw new Error("Configura ADMIN_NAME, ADMIN_EMAIL y ADMIN_PASSWORD antes de continuar.");
  }

  const prisma = require("../src/lib/prisma");
  try {
    const account = await createAdminAccount(prisma, bcrypt, input);
    console.log(`Cuenta administradora creada: ${account.email}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("No se pudo crear la cuenta administradora:", error.message);
  process.exitCode = 1;
});
