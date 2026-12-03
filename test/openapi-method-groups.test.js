const assert = require("node:assert/strict");
const test = require("node:test");
const openapi = require("../docs/openapi");

test("Swagger groups endpoint operations by HTTP method", () => {
  const methods = ["get", "post", "put", "delete", "patch"];
  const counts = Object.fromEntries(methods.map((method) => [method, 0]));

  for (const path of Object.values(openapi.paths)) {
    for (const method of methods) {
      if (!path[method]) continue;

      counts[method] += 1;
      assert.deepEqual(path[method].tags, [method.toUpperCase()]);
    }
  }

  for (const method of methods) {
    assert.ok(counts[method] >= 5, `Expected at least five ${method.toUpperCase()} endpoints`);
  }
});
