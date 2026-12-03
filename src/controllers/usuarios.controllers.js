const { createHandler, requireBigIntId } = require("./helpers");

exports.crear = createHandler("usuario", (body) => ({
  rolId: requireBigIntId(body, "rolId"),
}));
