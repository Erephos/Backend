const { z } = require("zod");
const { idParamsSchema } = require("./common.schema");

module.exports = {
  create: z.object({}).strict(),
  idParams: idParamsSchema("bigint"),
};
