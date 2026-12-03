const {
  crudHandlers,
  partialData,
  requireBigIntId,
  requireDate,
  requireDecimal,
  requireEnum,
  requireString,
} = require("./helpers");

const buildData = (body) => {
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
};

module.exports = crudHandlers(
  "pago",
  "bigint",
  buildData,
  (body) => partialData(body, {
    socioId: (value, field) => requireBigIntId(value, field),
    membresiaId: (value, field) => requireBigIntId(value, field),
    monto: (value, field) => requireDecimal(value, field),
    metodo: (value, field) => requireEnum(value, field, [
      "EFECTIVO",
      "TARJETA",
      "TRANSFERENCIA",
      "OTRO",
    ]),
    registradoPorId: (value, field) => requireBigIntId(value, field),
    estado: (value, field) => requireEnum(value, field, ["REGISTRADO", "ANULADO"]),
    fechaPago: (value, field) => requireDate(value, field),
    anuladoPorId: (value, field) => value[field] === null ? null : requireBigIntId(value, field),
    anuladoEn: (value, field) => value[field] === null ? null : requireDate(value, field),
    motivoAnulacion: (value, field) => value[field] === null ? null : requireString(value, field, 200),
  }),
);
