const jwt = require("jsonwebtoken");
const getJwtSecret = require("../lib/jwt-secret");

module.exports = (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);
  if (!match) {
    return res.status(401).json({ error: "Se requiere un token Bearer." });
  }
  const secret = getJwtSecret();
  if (!secret) {
    return res.status(503).json({ error: "La autenticación no está configurada." });
  }

  try {
    req.usuario = jwt.verify(match[1], secret);
    return next();
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado." });
  }
};
