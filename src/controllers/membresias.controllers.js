const {
  createHandler,
  requireBigIntId,
  requireDate,
  requireDecimal,
} = require("./helpers");

exports.crear = createHandler("membresia", (body) => ({
  socioId: requireBigIntId(body, "socioId"),
  planId: requireBigIntId(body, "planId"),
  fechaInicio: requireDate(body, "fechaInicio"),
  fechaFin: requireDate(body, "fechaFin"),
  precioPagado: requireDecimal(body, "precioPagado"),
}));
