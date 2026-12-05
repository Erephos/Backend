const express = require("express");
const productosController = require("../controllers/productos.controllers");
const authMiddleware = require("../middleware/auth");
const soloAdmin = require("../middleware/solo-admin");
const validate = require("../middleware/validate");
const productoSchemas = require("../schemas/producto.schema");
const { paginationQuerySchema } = require("../schemas/common.schema");

const router = express.Router();

router.get("/", validate(paginationQuerySchema, "query"), productosController.listar);
router.get(
  "/:id",
  validate(productoSchemas.idParams, "params"),
  productosController.obtener,
);
router.post("/", authMiddleware, validate(productoSchemas.create), productosController.crear);
router.put(
  "/:id",
  authMiddleware,
  validate(productoSchemas.idParams, "params"),
  validate(productoSchemas.update),
  productosController.actualizar,
);
router.patch(
  "/:id",
  authMiddleware,
  validate(productoSchemas.idParams, "params"),
  validate(productoSchemas.patch),
  productosController.actualizarParcial,
);
router.delete(
  "/:id",
  authMiddleware,
  soloAdmin,
  validate(productoSchemas.idParams, "params"),
  productosController.eliminar,
);

module.exports = router;
