const { idParamsSchema, makeCrudSchemas, positiveBigIntId } = require("./common.schema");

module.exports = {
  ...makeCrudSchemas({
    rolId: positiveBigIntId,
  }),
  idParams: idParamsSchema("bigint"),
};
