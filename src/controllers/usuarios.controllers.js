const { crudHandlers, partialData, requireBigIntId } = require("./helpers");

const buildData = (body) => ({
  rolId: requireBigIntId(body, "rolId"),
});

module.exports = crudHandlers(
  "usuario",
  "bigint",
  buildData,
  (body) => partialData(body, {
    rolId: (value, field) => requireBigIntId(value, field),
  }),
);
