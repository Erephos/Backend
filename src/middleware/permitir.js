function permitir(...rolesPermitidos) {
  if (
    rolesPermitidos.length === 0 ||
    rolesPermitidos.some((rol) => typeof rol !== "string" || rol.trim() === "")
  ) {
    throw new TypeError("Se requiere al menos un rol válido.");
  }

  const roles = new Set(rolesPermitidos);

  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ error: "Se requiere autenticación." });
    }
    if (!roles.has(req.usuario.rol)) {
      return res.status(403).json({ error: "No tienes permisos para realizar esta acción." });
    }
    return next();
  };
}

module.exports = permitir;
