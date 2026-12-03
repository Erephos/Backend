const { createHandler, requireString } = require("./helpers");

exports.crear = createHandler("rol", (body) => ({
  nombre: requireString(body, "nombre", 30),
}));
