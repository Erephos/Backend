const {
  crudHandlers,
  partialData,
  requireBigIntId,
  requireDate,
  requireDecimal,
} = require("./helpers");

const buildData = (body) => ({
  socioId: requireBigIntId(body, "socioId"),
  planId: requireBigIntId(body, "planId"),
  fechaInicio: requireDate(body, "fechaInicio"),
  fechaFin: requireDate(body, "fechaFin"),
  precioPagado: requireDecimal(body, "precioPagado"),
});

module.exports = crudHandlers(
  "membresia",
  "bigint",
  buildData,
  (body) => partialData(body, {
    socioId: (value, field) => requireBigIntId(value, field),
    planId: (value, field) => requireBigIntId(value, field),
    fechaInicio: (value, field) => requireDate(value, field),
    fechaFin: (value, field) => requireDate(value, field),
    precioPagado: (value, field) => requireDecimal(value, field),
  }),
);
