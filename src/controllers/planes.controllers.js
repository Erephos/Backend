const {
  createHandler,
  requireBoolean,
  requireDecimal,
  requireInteger,
  requireString,
} = require("./helpers");

exports.crear = createHandler("plan", (body) => {
  const data = {
    nombre: requireString(body, "nombre", 30),
    precio: requireDecimal(body, "precio"),
    duracionDias: requireInteger(body, "duracionDias"),
  };
  if (body.activo !== undefined) {
    data.activo = requireBoolean(body, "activo");
  }
  return data;
});
