const express = require("express");
require("dotenv").config();
const app = express();
const PORT = process.env.PORT || 3000;
const swaggerUi = require("swagger-ui-express");
const openapi = require("./docs/openapi.js")
const productosController = require("./src/controllers/productos.controllers");
const clientesController = require("./src/controllers/clientes.controllers");
const rolesController = require("./src/controllers/roles.controllers");
const usuariosController = require("./src/controllers/usuarios.controllers");
const sociosController = require("./src/controllers/socios.controllers");
const planesController = require("./src/controllers/planes.controllers");
const membresiasController = require("./src/controllers/membresias.controllers");
const pagosController = require("./src/controllers/pagos.controllers");
const validate = require("./src/middleware/validate");
const {
  productoCreateSchema,
  productoIdParamsSchema,
  productoPatchSchema,
  productoSchema,
} = require("./src/schemas/producto.schema");

app.use(express.json());
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    swaggerOptions: { tryItOutEnabled: true },
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({ estado: "ok" });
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
  const anioActual = new Date().getFullYear(); //2026
  const anio = parseInt(req.params.anio); //2007

  if(!Number.isInteger(anio) || anio < 1900 || anio > anioActual){
    return res.status(400).json({ error: "Año invalido"});
  }
    res.json({ anionacimiento: anio, edad: anioActual - anio});
});

//nivel 3
app.get("/api/productos", productosController.listar);
app.get(
  "/api/productos/:id",
  validate(productoIdParamsSchema, "params"),
  productosController.obtener,
);
app.post(
  "/api/productos",
  validate(productoCreateSchema),
  productosController.crear,
);
app.put(
  "/api/productos/:id",
  validate(productoIdParamsSchema, "params"),
  validate(productoSchema),
  productosController.actualizar,
);
app.patch(
  "/api/productos/:id",
  validate(productoIdParamsSchema, "params"),
  validate(productoPatchSchema),
  productosController.actualizarParcial,
);
app.delete(
  "/api/productos/:id",
  validate(productoIdParamsSchema, "params"),
  productosController.eliminar,
);

function mountCrudRoutes(path, controller) {
  app.get(`/api/${path}`, controller.listar);
  app.get(`/api/${path}/:id`, controller.obtener);
  app.post(`/api/${path}`, controller.crear);
  if (controller.actualizar) {
    app.put(`/api/${path}/:id`, controller.actualizar);
  }
  if (controller.actualizarParcial) {
    app.patch(`/api/${path}/:id`, controller.actualizarParcial);
  }
  app.delete(`/api/${path}/:id`, controller.eliminar);
}

mountCrudRoutes("clientes", clientesController);
mountCrudRoutes("roles", rolesController);
mountCrudRoutes("usuarios", usuariosController);
mountCrudRoutes("socios", sociosController);
mountCrudRoutes("planes", planesController);
mountCrudRoutes("membresias", membresiasController);
mountCrudRoutes("pagos", pagosController);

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
