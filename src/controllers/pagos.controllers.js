const {
  createHandler,
  requireBigIntId,
  requireDate,
  requireDecimal,
  requireEnum,
  requireString,
} = require("./helpers");

exports.crear = createHandler("pago", (body) => {
  const data = {
    socioId: requireBigIntId(body, "socioId"),
    membresiaId: requireBigIntId(body, "membresiaId"),
    monto: requireDecimal(body, "monto"),
    metodo: requireEnum(body, "metodo", [
      "EFECTIVO",
      "TARJETA",
      "TRANSFERENCIA",
      "OTRO",
    ]),
    registradoPorId: requireBigIntId(body, "registradoPorId"),
  };

  if (body.estado !== undefined) {
    data.estado = requireEnum(body, "estado", ["REGISTRADO", "ANULADO"]);
  }
  if (body.fechaPago !== undefined) {
    data.fechaPago = requireDate(body, "fechaPago");
  }
  if (body.anuladoPorId !== undefined) {
    data.anuladoPorId = requireBigIntId(body, "anuladoPorId");
  }
  if (body.anuladoEn !== undefined) {
    data.anuladoEn = requireDate(body, "anuladoEn");
  }
  if (body.motivoAnulacion !== undefined) {
    data.motivoAnulacion = requireString(body, "motivoAnulacion", 200);
  }

  return data;
});
