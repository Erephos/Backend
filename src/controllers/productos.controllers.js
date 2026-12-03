const prisma = require("../lib/prisma");

exports.crear = async (req, res, next) => {
  const { nombre } = req.body ?? {};

  if (typeof nombre !== "string" || !nombre.trim()) {
    return res.status(400).json({
      error: "El campo nombre es obligatorio y debe ser texto.",
    });
  }

  try {
    const nuevo = await prisma.producto.create({
      data: { nombre: nombre.trim() },
    });
    return res.status(201).json(nuevo);
  } catch (err) {
    return next(err);
  }
};
