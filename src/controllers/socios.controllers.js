const { createHandler, crudHandlers } = require("./helpers");

const handlers = crudHandlers("socio", "bigint", () => ({}), () => ({}));

module.exports = {
  listar: handlers.listar,
  obtener: handlers.obtener,
  crear: createHandler("socio", () => ({})),
  eliminar: handlers.eliminar,
};
