const { z } = require("zod");
const {
  decimalInput,
  idParamsSchema,
  makeCrudSchemas,
  requiredString,
} = require("./common.schema");

module.exports = {
  ...makeCrudSchemas({
    nombre: requiredString(30),
    precio: decimalInput,
    duracionDias: z.number().int().positive().max(2147483647),
    activo: z.boolean(),
  }, {
    createOptional: ["activo"],
    updateOptional: ["activo"],
  }),
  idParams: idParamsSchema("bigint"),
};
