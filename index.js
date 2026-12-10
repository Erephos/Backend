const express = require("express");
require("dotenv").config();
const app = express();
const PORT = process.env.PORT || 3000;
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi.js")
const prisma = require("./src/lib/prisma");
const authRoutes = require("./src/routes/auth.routes");
const authMiddleware = require("./src/middleware/auth");
const permitir = require("./src/middleware/permitir");
const calcularEdadPorAnio = require("./src/lib/edad");
const productosRoutes = require("./src/routes/productos.routes");
const clientesController = require("./src/controllers/clientes.controllers");
const rolesController = require("./src/controllers/roles.controllers");
const usuariosController = require("./src/controllers/usuarios.controllers");
const sociosController = require("./src/controllers/socios.controllers");
const planesController = require("./src/controllers/planes.controllers");
const membresiasController = require("./src/controllers/membresias.controllers");
const pagosController = require("./src/controllers/pagos.controllers");
const validate = require("./src/middleware/validate");
const clienteSchemas = require("./src/schemas/cliente.schema");
const rolSchemas = require("./src/schemas/rol.schema");
const usuarioSchemas = require("./src/schemas/usuario.schema");
const socioSchemas = require("./src/schemas/socio.schema");
const planSchemas = require("./src/schemas/plan.schema");
const membresiaSchemas = require("./src/schemas/membresia.schema");
const pagoSchemas = require("./src/schemas/pago.schema");
const { paginationQuerySchema } = require("./src/schemas/common.schema");

app.use(express.json());
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    swaggerOptions: { tryItOutEnabled: true },
  }),
);
app.use("/api/auth", authRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ estado: "ok" });
});

app.get("/api/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ estado: "disponible" });
  } catch (err) {
    console.error("Database readiness check failed:", err);
    return res.status(503).json({ estado: "no disponible" });
  }
});

app.get("/api/saludo", (req, res) => {
  res.json({ mensaje: "Hola desde mi API" });
});

//Primer ejercicio
app.get("/api/yo", (req, res) => {
  res.json({nombre: "ximena lozada escobar", carrera: "Ing. de software"})
})

//Segundo ejercicio
app.get("/api/edad/:anio", (req, res) => {
  const resultado = calcularEdadPorAnio(req.params.anio);
  if (!resultado) {
    return res.status(400).json({ error: "Año invalido" });
  }
  return res.json(resultado);
});

app.use("/api/productos", productosRoutes);
app.use("/api", authMiddleware);

function mountCrudRoutes(path, controller, schemas) {
  app.get(
    `/api/${path}`,
    validate(schemas.listQuery || paginationQuerySchema, "query"),
    controller.listar,
  );
  app.get(
    `/api/${path}/:id`,
    validate(schemas.idParams, "params"),
    controller.obtener,
  );
  app.post(`/api/${path}`, validate(schemas.create), controller.crear);
  if (controller.actualizar) {
    app.put(
      `/api/${path}/:id`,
      permitir("admin"),
      validate(schemas.idParams, "params"),
      validate(schemas.update),
      controller.actualizar,
    );
  }
  if (controller.actualizarParcial) {
    app.patch(
      `/api/${path}/:id`,
      permitir("admin"),
      validate(schemas.idParams, "params"),
      validate(schemas.patch),
      controller.actualizarParcial,
    );
  }
  if (controller.eliminar) {
    app.delete(
      `/api/${path}/:id`,
      permitir("admin"),
      validate(schemas.idParams, "params"),
      controller.eliminar,
    );
  }
}

//nivel 3
mountCrudRoutes("clientes", clientesController, clienteSchemas);
mountCrudRoutes("roles", rolesController, rolSchemas);
mountCrudRoutes("usuarios", usuariosController, usuarioSchemas);
mountCrudRoutes("socios", sociosController, socioSchemas);
mountCrudRoutes("planes", planesController, planSchemas);
mountCrudRoutes("membresias", membresiasController, membresiaSchemas);
app.post(
  "/api/pagos/:id/anular",
  validate(pagoSchemas.idParams, "params"),
  validate(pagoSchemas.anulacion),
  pagosController.anular,
);
mountCrudRoutes("pagos", pagosController, pagoSchemas);

app.use((err, _req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo debe contener JSON válido." });
  }
  if (err.code === "P2002") {
    return res.status(409).json({ error: "Ya existe un registro con esos datos." });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ error: "Registro no encontrado." });
  }
  if (err.code === "P2003") {
    return res.status(400).json({ error: "Una referencia no corresponde a un registro existente." });
  }

  console.error(err);
  return res.status(500).json({ error: "Error interno del servidor." });
});

app.listen(PORT, () => console.log("API lista"));
