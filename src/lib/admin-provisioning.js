const { registroSchema } = require("../schemas/auth.schema");

async function createAdminAccount(database, bcrypt, input) {
  const parsed = registroSchema.safeParse(input);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "_root"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Datos de administrador inválidos: ${details}`);
  }

  const password = await bcrypt.hash(parsed.data.password, 10);
  return database.cuenta.create({
    data: {
      nombre: parsed.data.nombre,
      email: parsed.data.email,
      password,
      rol: "admin",
    },
    select: { id: true, nombre: true, email: true, rol: true },
  });
}

module.exports = { createAdminAccount };
