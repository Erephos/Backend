const { z } = require("zod");
const {
  dateInput,
  decimalInput,
  idParamsSchema,
  makeCrudSchemas,
  paginationQuerySchema,
  positiveBigIntId,
} = require("./common.schema");

const listQuery = paginationQuerySchema.extend({
  socioId: positiveBigIntId.optional(),
  planNombre: z.string().trim().min(1).max(30).optional(),
}).strict();

module.exports = {
  ...makeCrudSchemas({
    socioId: positiveBigIntId,
    planId: positiveBigIntId,
    fechaInicio: dateInput,
    fechaFin: dateInput,
    precioPagado: decimalInput,
  }),
  idParams: idParamsSchema("bigint"),
  listQuery,
};
