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

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));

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
app.post("/api/productos", productosController.crear);
app.post("/api/clientes", clientesController.crear);
app.post("/api/roles", rolesController.crear);
app.post("/api/usuarios", usuariosController.crear);
app.post("/api/socios", sociosController.crear);
app.post("/api/planes", planesController.crear);
app.post("/api/membresias", membresiasController.crear);
app.post("/api/pagos", pagosController.crear);

app.listen(PORT, () => console.log("API lista"));
