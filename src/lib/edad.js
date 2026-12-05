function calcularEdadPorAnio(value, currentYear = new Date().getFullYear()) {
  if (typeof value !== "string" || !/^\d{4}$/.test(value)) {
    return null;
  }

  const birthYear = Number(value);
  if (!Number.isSafeInteger(birthYear) || birthYear < 1900 || birthYear > currentYear) {
    return null;
  }

  return {
    anionacimiento: birthYear,
    edad: currentYear - birthYear,
  };
}

module.exports = calcularEdadPorAnio;
