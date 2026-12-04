const prisma = require("../lib/prisma");
const { crudHandlers, parseId, toJsonSafe } = require("./helpers");

const handlers = crudHandlers("pago", "bigint");

function createCancellationHandler(database) {
  return async (req, res, next) => {
    let id;
    try {
      id = parseId(req.params.id, "bigint");
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }

    try {
      const result = await database.pago.updateMany({
        where: { id, estado: "REGISTRADO" },
        data: {
          ...req.body,
          anuladoEn: new Date(),
          estado: "ANULADO",
        },
      });
      if (result.count === 0) {
        const existing = await database.pago.findUnique({ where: { id } });
        if (!existing) {
          return res.status(404).json({ error: "Registro no encontrado." });
        }
        return res.status(409).json({ error: "El pago ya está anulado." });
      }
      const payment = await database.pago.findUnique({ where: { id } });
      return res.status(200).json(toJsonSafe(payment));
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  ...handlers,
  anular: createCancellationHandler(prisma),
  createCancellationHandler,
};
