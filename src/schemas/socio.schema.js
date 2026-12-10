const { idParamsSchema, makeCrudSchemas, requiredString } = require("./common.schema");

module.exports = {
  ...makeCrudSchemas({ nombre: requiredString(100) }),
  idParams: idParamsSchema("bigint"),
};
