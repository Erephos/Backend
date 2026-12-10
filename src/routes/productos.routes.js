const express = require("express");
const productosController = require("../controllers/productos.controllers");
const authMiddleware = require("../middleware/auth");
const permitir = require("../middleware/permitir");
const validate = require("../middleware/validate");
const productoSchemas = require("../schemas/producto.schema");

const router = express.Router();

router.get("/", validate(productoSchemas.listQuery, "query"), productosController.listar);
router.get(
  "/:id",
  validate(productoSchemas.idParams, "params"),
  productosController.obtener,
);
router.post("/", authMiddleware, validate(productoSchemas.create), productosController.crear);
router.put(
  "/:id",
  authMiddleware,
  permitir("admin"),
  validate(productoSchemas.idParams, "params"),
  validate(productoSchemas.update),
  productosController.actualizar,
);
router.patch(
  "/:id",
  authMiddleware,
  permitir("admin"),
  validate(productoSchemas.idParams, "params"),
  validate(productoSchemas.patch),
  productosController.actualizarParcial,
);
router.delete(
  "/:id",
  authMiddleware,
  permitir("admin"),
  validate(productoSchemas.idParams, "params"),
  productosController.eliminar,
);

module.exports = router;
