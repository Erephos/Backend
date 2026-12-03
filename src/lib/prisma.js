const { PrismaClient } = require("../../generated/prisma");
const { PrismaNeon } = require("@prisma/adapter-neon");

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Falta configurar DATABASE_URL para conectar con PostgreSQL.");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
