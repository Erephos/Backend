const { idParamsSchema, makeCrudSchemas, dateInput, requiredString } = require("./common.schema");

module.exports = {
  ...makeCrudSchemas({
    nombre: requiredString(),
    fecha: dateInput,
    createdAt: dateInput,
  }),
  idParams: idParamsSchema("number"),
};
