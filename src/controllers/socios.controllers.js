const { crudHandlers } = require("./helpers");

const handlers = crudHandlers("socio", "bigint");

module.exports = {
  listar: handlers.listar,
  obtener: handlers.obtener,
  crear: handlers.crear,
  eliminar: handlers.eliminar,
};
