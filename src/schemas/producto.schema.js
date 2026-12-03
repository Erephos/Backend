const { z } = require("zod");

const nombre = z.string().trim().min(1, "El nombre no puede estar vacío.");
const precio = z.number().finite().nonnegative();
const stock = z.number().int().nonnegative();

const productoSchema = z.object({
  nombre,
  precio,
  stock,
}).strict();

const productoCreateSchema = productoSchema.extend({
  precio: precio.optional(),
  stock: stock.optional(),
});

const productoPatchSchema = productoSchema
  .partial()
  .refine((producto) => Object.keys(producto).length > 0, {
    message: "Debe proporcionar al menos un campo para actualizar.",
  });

const productoIdParamsSchema = z.object({
  id: z.string()
    .regex(/^[1-9]\d*$/, "El ID debe ser un entero positivo.")
    .transform(Number)
    .refine(Number.isSafeInteger, "El ID excede el rango permitido."),
});

module.exports = {
  productoCreateSchema,
  productoIdParamsSchema,
  productoPatchSchema,
  productoSchema,
};
