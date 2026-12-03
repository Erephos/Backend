const prisma = require("../lib/prisma");

class InputError extends Error {}

function requireObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new InputError("El cuerpo debe ser un objeto JSON.");
  }
  return body;
}

function requireString(body, field, maxLength) {
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) {
    throw new InputError(`El campo ${field} es obligatorio y debe ser texto.`);
  }
  const normalized = value.trim();
  if (maxLength && normalized.length > maxLength) {
    throw new InputError(`El campo ${field} no puede superar ${maxLength} caracteres.`);
  }
  return normalized;
}

function requireBigIntId(body, field) {
  const value = body[field];
  const text = String(value);
  if (
    (typeof value !== "string" && !Number.isSafeInteger(value)) ||
    !/^[1-9]\d*$/.test(text)
  ) {
    throw new InputError(`El campo ${field} debe ser un ID entero positivo.`);
  }
  return BigInt(text);
}

function requireDate(body, field) {
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) {
    throw new InputError(`El campo ${field} es obligatorio y debe ser una fecha válida.`);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new InputError(`El campo ${field} debe ser una fecha válida.`);
  }
  return date;
}

function requireDecimal(body, field) {
  const value = body[field];
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !/^-?\d{1,8}(?:\.\d{1,2})?$/.test(String(value))
  ) {
    throw new InputError(`El campo ${field} debe ser un decimal con hasta 2 posiciones.`);
  }
  return String(value);
}

function requireInteger(body, field) {
  const value = body[field];
  if (!Number.isInteger(value) || value < 1 || value > 2147483647) {
    throw new InputError(`El campo ${field} debe ser un entero positivo.`);
  }
  return value;
}

function requireBoolean(body, field) {
  const value = body[field];
  if (typeof value !== "boolean") {
    throw new InputError(`El campo ${field} debe ser booleano.`);
  }
  return value;
}

function requireEnum(body, field, allowedValues) {
  const value = body[field];
  if (!allowedValues.includes(value)) {
    throw new InputError(`El campo ${field} debe ser uno de: ${allowedValues.join(", ")}.`);
  }
  return value;
}

function toJsonSafe(value) {
  return JSON.parse(
    JSON.stringify(value, (_key, item) =>
      typeof item === "bigint" ? item.toString() : item,
    ),
  );
}

function createHandler(model, buildData) {
  return async (req, res, next) => {
    let data;
    try {
      data = buildData(requireObject(req.body ?? {}));
    } catch (err) {
      if (err instanceof InputError) {
        return res.status(400).json({ error: err.message });
      }
      return next(err);
    }

    try {
      const created = await prisma[model].create({ data });
      return res.status(201).json(toJsonSafe(created));
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  createHandler,
  requireBigIntId,
  requireBoolean,
  requireDate,
  requireDecimal,
  requireEnum,
  requireInteger,
  requireString,
};
