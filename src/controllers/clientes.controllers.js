const { createHandler, requireDate, requireString } = require("./helpers");

exports.crear = createHandler("cliente", (body) => ({
  nombre: requireString(body, "nombre"),
  fecha: requireDate(body, "fecha"),
  createdAt: requireDate(body, "createdAt"),
}));
