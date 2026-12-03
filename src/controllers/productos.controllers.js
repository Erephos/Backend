const prisma = require("../lib/prisma");

exports.listar = async (_req, res, next) => {
  try {
    const productos = await prisma.producto.findMany({ orderBy: { id: "asc" } });
    return res.status(200).json(productos);
  } catch (err) {
    return next(err);
  }
};

exports.obtener = async (req, res, next) => {
  try {
    const producto = await prisma.producto.findUnique({
      where: { id: req.params.id },
    });
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }
    return res.status(200).json(producto);
  } catch (err) {
    return next(err);
  }
};

exports.crear = async (req, res, next) => {
  try {
    const nuevo = await prisma.producto.create({ data: req.body });
    return res.status(201).json(nuevo);
  } catch (err) {
    return next(err);
  }
};

exports.actualizar = async (req, res, next) => {
  try {
    const producto = await prisma.producto.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return res.status(200).json(producto);
  } catch (err) {
    return next(err);
  }
};

exports.actualizarParcial = async (req, res, next) => {
  try {
    const producto = await prisma.producto.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return res.status(200).json(producto);
  } catch (err) {
    return next(err);
  }
};

exports.eliminar = async (req, res, next) => {
  try {
    await prisma.producto.delete({ where: { id: req.params.id } });
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
};
