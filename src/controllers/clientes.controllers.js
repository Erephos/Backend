const {
  crudHandlers,
  partialData,
  requireDate,
  requireString,
} = require("./helpers");

const buildData = (body) => ({
  nombre: requireString(body, "nombre"),
  fecha: requireDate(body, "fecha"),
  createdAt: requireDate(body, "createdAt"),
});

module.exports = crudHandlers(
  "cliente",
  "number",
  buildData,
  (body) => partialData(body, {
    nombre: (value, field) => requireString(value, field),
    fecha: (value, field) => requireDate(value, field),
    createdAt: (value, field) => requireDate(value, field),
  }),
);
