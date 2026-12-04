const { z } = require("zod");

const int64Max = 9223372036854775807n;

const positiveBigIntId = z
  .union([
    z.string().regex(/^[1-9]\d*$/),
    z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  ])
  .transform((value) => BigInt(value))
  .refine((value) => value <= int64Max, "El ID excede el rango permitido.");

const dateInput = z
  .string()
  .trim()
  .min(1, "La fecha es obligatoria.")
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "La fecha debe ser válida.")
  .transform((value) => new Date(value));

const decimalInput = z
  .union([z.string(), z.number().finite()])
  .refine(
    (value) => /^-?\d{1,8}(?:\.\d{1,2})?$/.test(String(value)),
    "Debe ser un decimal con hasta 2 posiciones.",
  )
  .transform(String);

const requiredString = (maxLength) => {
  let schema = z.string().trim().min(1, "El texto no puede estar vacío.");
  if (maxLength) schema = schema.max(maxLength);
  return schema;
};

function makeCrudSchemas(shape, { createOptional = [], updateOptional = [] } = {}) {
  const createShape = { ...shape };
  const updateShape = { ...shape };
  for (const field of createOptional) {
    createShape[field] = createShape[field].optional();
  }
  for (const field of updateOptional) {
    updateShape[field] = updateShape[field].optional();
  }

  const update = z.object(updateShape).strict();
  const patch = z.object(shape).partial().strict().refine(
    (value) => Object.keys(value).length > 0,
    "Debe proporcionar al menos un campo para actualizar.",
  );
  return {
    create: z.object(createShape).strict(),
    update,
    patch,
  };
}

function idParamsSchema(idType) {
  let id = z.string().regex(/^[1-9]\d*$/, "El ID debe ser un entero positivo.");
  if (idType === "bigint") {
    id = id.refine((value) => BigInt(value) <= int64Max, "El ID excede el rango permitido.");
  } else {
    id = id.refine(
      (value) => Number.isSafeInteger(Number(value)),
      "El ID excede el rango permitido.",
    );
  }
  return z.object({ id });
}

const paginationQuerySchema = z.object({
  page: z.string().regex(/^[1-9]\d*$/).refine(
    (value) => Number.isSafeInteger(Number(value)),
    "La página excede el rango permitido.",
  ).optional(),
  limit: z.string().regex(/^[1-9]\d*$/).refine(
    (value) => Number(value) <= 100,
    "El límite no puede superar 100.",
  ).optional(),
});

module.exports = {
  dateInput,
  decimalInput,
  idParamsSchema,
  makeCrudSchemas,
  paginationQuerySchema,
  positiveBigIntId,
  requiredString,
};
