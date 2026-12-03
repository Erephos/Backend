const {
  crudHandlers,
  partialData,
  requireBoolean,
  requireDecimal,
  requireInteger,
  requireString,
} = require("./helpers");

const buildData = (body) => {
  const data = {
    nombre: requireString(body, "nombre", 30),
    precio: requireDecimal(body, "precio"),
    duracionDias: requireInteger(body, "duracionDias"),
  };
  if (body.activo !== undefined) {
    data.activo = requireBoolean(body, "activo");
  }
  return data;
};

module.exports = crudHandlers(
  "plan",
  "bigint",
  buildData,
  (body) => partialData(body, {
    nombre: (value, field) => requireString(value, field, 30),
    precio: (value, field) => requireDecimal(value, field),
    duracionDias: (value, field) => requireInteger(value, field),
    activo: (value, field) => requireBoolean(value, field),
  }),
);
