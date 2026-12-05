const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");
const getJwtSecret = require("../lib/jwt-secret");

function publicAccount(account) {
  return {
    id: String(account.id),
    nombre: account.nombre,
    email: account.email,
    rol: account.rol,
  };
}

function createAuthHandlers(database, crypto = { bcrypt, jwt }) {
  const unavailable = (res) =>
    res.status(503).json({ error: "La autenticación no está configurada." });

  const createToken = (account, secret) =>
    crypto.jwt.sign(
      {
        sub: String(account.id),
        email: account.email,
        rol: account.rol,
      },
      secret,
      { expiresIn: "2h" },
    );

  return {
    registrar: async (req, res, next) => {
      const secret = getJwtSecret();
      if (!secret) return unavailable(res);

      try {
        const password = await crypto.bcrypt.hash(req.body.password, 10);
        const account = await database.cuenta.create({
          data: {
            nombre: req.body.nombre,
            email: req.body.email,
            password,
          },
        });
        return res.status(201).json({
          cuenta: publicAccount(account),
          token: createToken(account, secret),
        });
      } catch (err) {
        if (err.code === "P2002") {
          return res.status(409).json({ error: "El email ya está registrado." });
        }
        return next(err);
      }
    },
    iniciarSesion: async (req, res, next) => {
      const secret = getJwtSecret();
      if (!secret) return unavailable(res);

      try {
        const account = await database.cuenta.findUnique({
          where: { email: req.body.email },
        });
        if (!account || !(await crypto.bcrypt.compare(req.body.password, account.password))) {
          return res.status(401).json({ error: "Credenciales inválidas." });
        }
        return res.status(200).json({
          cuenta: publicAccount(account),
          token: createToken(account, secret),
        });
      } catch (err) {
        return next(err);
      }
    },
    perfil: async (req, res, next) => {
      const subject = req.usuario && req.usuario.sub;
      if (typeof subject !== "string" || !/^[1-9]\d*$/.test(subject)) {
        return res.status(401).json({ error: "Token inválido o expirado." });
      }

      let id;
      try {
        id = BigInt(subject);
      } catch {
        return res.status(401).json({ error: "Token inválido o expirado." });
      }
      if (id > 9223372036854775807n) {
        return res.status(401).json({ error: "Token inválido o expirado." });
      }

      try {
        const account = await database.cuenta.findUnique({
          where: { id },
          select: { id: true, nombre: true, email: true, rol: true },
        });
        if (!account) {
          return res.status(404).json({ error: "Cuenta no encontrada." });
        }
        return res.status(200).json({ cuenta: publicAccount(account) });
      } catch (err) {
        return next(err);
      }
    },
  };
}

module.exports = {
  ...createAuthHandlers(prisma),
  createAuthHandlers,
};
