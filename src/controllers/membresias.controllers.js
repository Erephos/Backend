const { crudHandlers } = require("./helpers");

module.exports = crudHandlers("membresia", "bigint", {
  include: {
    socio: true,
    plan: true,
  },
});
