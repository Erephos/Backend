module.exports = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== "admin") {
    return res.status(403).json({ error: "Se requieren permisos de administrador." });
  }
  return next();
};
