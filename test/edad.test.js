const assert = require("node:assert/strict");
const test = require("node:test");

const calcularEdadPorAnio = require("../src/lib/edad");

test("birth year parsing rejects trailing characters and out-of-range years", () => {
  assert.equal(calcularEdadPorAnio("2007abc", 2026), null);
  assert.equal(calcularEdadPorAnio("1899", 2026), null);
  assert.equal(calcularEdadPorAnio("2027", 2026), null);
  assert.deepEqual(calcularEdadPorAnio("2007", 2026), {
    anionacimiento: 2007,
    edad: 19,
  });
});
