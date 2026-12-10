const { z } = require("zod");
const {
  idParamsSchema,
  makeCrudSchemas,
  paginationQuerySchema,
  requiredString,
} = require("./common.schema");

const fields = {
  nombre: requiredString(),
  precio: z.number().finite().nonnegative(),
  stock: z.number().int().nonnegative().max(2147483647),
};

const schemas = makeCrudSchemas(fields, {
  createOptional: ["precio", "stock"],
});

const priceFilter = z
  .string()
  .regex(/^\d+(?:\.\d{1,2})?$/, "El precio debe ser un número no negativo con hasta 2 decimales.")
  .refine((value) => Number.isFinite(Number(value)), "El precio excede el rango permitido.")
  .optional();

const listQuery = paginationQuerySchema
  .extend({
    nombre: z.string().trim().min(1).max(100).optional(),
    minPrecio: priceFilter,
    maxPrecio: priceFilter,
  })
  .strict()
  .refine(
    ({ minPrecio, maxPrecio }) =>
      minPrecio === undefined ||
      maxPrecio === undefined ||
      Number(minPrecio) <= Number(maxPrecio),
    {
      path: ["maxPrecio"],
      message: "maxPrecio debe ser mayor o igual que minPrecio.",
    },
  );

module.exports = {
  ...schemas,
  idParams: idParamsSchema("number"),
  listQuery,
};
