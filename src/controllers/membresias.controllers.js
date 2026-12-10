const prisma = require("../lib/prisma");
const { createCrudHandlers } = require("./helpers");

function createMembresiaHandlers(database) {
  return createCrudHandlers(database, "membresia", "bigint", {
    include: {
      socio: true,
      plan: true,
    },
    buildWhere: ({ socioId, planNombre }) => ({
      ...(socioId !== undefined ? { socioId: BigInt(socioId) } : {}),
      ...(planNombre
        ? {
            plan: {
              is: {
                nombre: { contains: planNombre.trim(), mode: "insensitive" },
              },
            },
          }
        : {}),
    }),
  });
}

module.exports = {
  ...createMembresiaHandlers(prisma),
  createMembresiaHandlers,
};
