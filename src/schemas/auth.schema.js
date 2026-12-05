const { z } = require("zod");

const registroSchema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres"),
  email: z.string().trim().toLowerCase().email("Email inválido").max(320),
  password: z.string().min(8, "Mínimo 8 caracteres"),
}).strict();

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email inválido").max(320),
  password: z.string().min(1, "Ingresa tu contraseña"),
}).strict();

module.exports = { registroSchema, loginSchema };
