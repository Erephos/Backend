const { idParamsSchema, makeCrudSchemas, requiredString } = require("./common.schema");

module.exports = {
  ...makeCrudSchemas({
    nombre: requiredString(30),
  }),
  idParams: idParamsSchema("bigint"),
};
