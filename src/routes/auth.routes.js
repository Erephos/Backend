const express = require("express");
const authController = require("../controllers/auth.controllers");
const validate = require("../middleware/validate");
const authMiddleware = require("../middleware/auth");
const { loginSchema, registroSchema } = require("../schemas/auth.schema");

const router = express.Router();

router.post(["/registro", "/register"], validate(registroSchema), authController.registrar);
router.post("/login", validate(loginSchema), authController.iniciarSesion);
router.get("/perfil", authMiddleware, authController.perfil);

module.exports = router;
