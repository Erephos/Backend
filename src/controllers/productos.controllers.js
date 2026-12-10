const { crudHandlers } = require("./helpers");

module.exports = crudHandlers("producto", "number", {
  buildWhere: ({ nombre, minPrecio, maxPrecio }) => ({
    ...(nombre ? { nombre: { contains: nombre.trim(), mode: "insensitive" } } : {}),
    ...(minPrecio !== undefined || maxPrecio !== undefined
      ? {
          precio: {
            ...(minPrecio !== undefined ? { gte: Number(minPrecio) } : {}),
            ...(maxPrecio !== undefined ? { lte: Number(maxPrecio) } : {}),
          },
        }
      : {}),
  }),
});
