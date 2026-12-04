const { z } = require("zod");
const {
  dateInput,
  decimalInput,
  idParamsSchema,
  makeCrudSchemas,
  positiveBigIntId,
  requiredString,
} = require("./common.schema");

const paymentFields = {
  socioId: positiveBigIntId,
  membresiaId: positiveBigIntId,
  monto: decimalInput,
  metodo: z.enum(["EFECTIVO", "TARJETA", "TRANSFERENCIA", "OTRO"]),
  registradoPorId: positiveBigIntId,
  fechaPago: dateInput,
};

module.exports = {
  ...makeCrudSchemas(paymentFields, {
    createOptional: ["fechaPago"],
    updateOptional: ["fechaPago"],
  }),
  idParams: idParamsSchema("bigint"),
  anulacion: z.object({
    anuladoPorId: positiveBigIntId,
    motivoAnulacion: requiredString(200),
  }).strict(),
};
