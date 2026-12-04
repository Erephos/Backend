const {
  dateInput,
  decimalInput,
  idParamsSchema,
  makeCrudSchemas,
  positiveBigIntId,
} = require("./common.schema");

module.exports = {
  ...makeCrudSchemas({
    socioId: positiveBigIntId,
    planId: positiveBigIntId,
    fechaInicio: dateInput,
    fechaFin: dateInput,
    precioPagado: decimalInput,
  }),
  idParams: idParamsSchema("bigint"),
};
