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

function parseId(value, idType) {
  const isPositiveInteger = typeof value === "string" && /^[1-9]\d*$/.test(value);
  if (!isPositiveInteger) {
    throw new InputError("El ID debe ser un entero positivo.");
  }

  if (idType === "bigint") {
    const id = BigInt(value);
    if (id > 9223372036854775807n) {
      throw new InputError("El ID excede el rango permitido.");
    }
    return id;
  }

  const id = Number(value);
  if (!Number.isSafeInteger(id)) {
    throw new InputError("El ID excede el rango permitido.");
  }
  return id;
}

function crudHandlers(model, idType, buildData, buildPatchData) {
  const findId = (req) => parseId(req.params.id, idType);
  return {
    listar: async (_req, res, next) => {
      try {
        const records = await prisma[model].findMany({ orderBy: { id: "asc" } });
        return res.status(200).json(toJsonSafe(records));
      } catch (err) {
        return next(err);
      }
    },
    obtener: async (req, res, next) => {
      let id;
      try {
        id = findId(req);
      } catch (err) {
        return res.status(400).json({ error: err.message });
      }
      try {
        const record = await prisma[model].findUnique({ where: { id } });
        if (!record) {
          return res.status(404).json({ error: "Registro no encontrado." });
        }
        return res.status(200).json(toJsonSafe(record));
      } catch (err) {
        return next(err);
      }
    },
    crear: createHandler(model, buildData),
    actualizar: async (req, res, next) => {
      let id;
      let result;
      try {
        id = findId(req);
        result = buildData(requireObject(req.body ?? {}));
      } catch (err) {
        if (err instanceof InputError) {
          return res.status(400).json({ error: err.message });
        }
        return next(err);
      }
      try {
        const record = await prisma[model].update({ where: { id }, data: result });
        return res.status(200).json(toJsonSafe(record));
      } catch (err) {
        return next(err);
      }
    },
    actualizarParcial: async (req, res, next) => {
      let id;
      let result;
      try {
        id = findId(req);
        result = buildPatchData(requireObject(req.body ?? {}));
        if (Object.keys(result).length === 0) {
          return res.status(400).json({ error: "Debe proporcionar al menos un campo para actualizar." });
        }
      } catch (err) {
        if (err instanceof InputError) {
          return res.status(400).json({ error: err.message });
        }
        return next(err);
      }
      try {
        const record = await prisma[model].update({ where: { id }, data: result });
        return res.status(200).json(toJsonSafe(record));
      } catch (err) {
        return next(err);
      }
    },
    eliminar: async (req, res, next) => {
      let id;
      try {
        id = findId(req);
      } catch (err) {
        return res.status(400).json({ error: err.message });
      }
      try {
        await prisma[model].delete({ where: { id } });
        return res.status(204).end();
      } catch (err) {
        return next(err);
      }
    },
  };
}

function partialData(body, fields) {
  const unknownFields = Object.keys(body).filter((field) => !fields[field]);
  if (unknownFields.length > 0) {
    throw new InputError(`Campo(s) no permitido(s): ${unknownFields.join(", ")}.`);
  }
  const data = {};
  for (const [field, parse] of Object.entries(fields)) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = parse(body, field);
    }
  }
  return data;
}

module.exports = {
  createHandler,
  crudHandlers,
  partialData,
  requireBigIntId,
  requireBoolean,
  requireDate,
  requireDecimal,
  requireEnum,
  requireInteger,
  requireString,
};
