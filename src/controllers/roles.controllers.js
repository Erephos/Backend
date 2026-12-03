const { crudHandlers, partialData, requireString } = require("./helpers");

const buildData = (body) => ({
  nombre: requireString(body, "nombre", 30),
});

module.exports = crudHandlers(
  "rol",
  "bigint",
  buildData,
  (body) => partialData(body, {
    nombre: (value, field) => requireString(value, field, 30),
  }),
);
