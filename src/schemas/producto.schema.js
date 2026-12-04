const { z } = require("zod");
const { idParamsSchema, makeCrudSchemas, requiredString } = require("./common.schema");

const fields = {
  nombre: requiredString(),
  precio: z.number().finite().nonnegative(),
  stock: z.number().int().nonnegative().max(2147483647),
};

const schemas = makeCrudSchemas(fields, {
  createOptional: ["precio", "stock"],
});

module.exports = {
  ...schemas,
  idParams: idParamsSchema("number"),
};
