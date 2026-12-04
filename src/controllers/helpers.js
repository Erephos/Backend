const prisma = require("../lib/prisma");

class InputError extends Error {}

function toJsonSafe(value) {
  return JSON.parse(
    JSON.stringify(value, (_key, item) =>
      typeof item === "bigint" ? item.toString() : item,
    ),
  );
}

function parseListQuery(query) {
  const parsePositiveInteger = (value, field, fallback) => {
    const text = value === undefined ? String(fallback) : value;
    if (typeof text !== "string" || !/^[1-9]\d*$/.test(text)) {
      throw new InputError(`El parámetro ${field} debe ser un entero positivo.`);
    }
    const number = Number(text);
    if (!Number.isSafeInteger(number)) {
      throw new InputError(`El parámetro ${field} excede el rango permitido.`);
    }
    return number;
  };
  const page = parsePositiveInteger(query.page, "page", 1);
  const limit = parsePositiveInteger(query.limit, "limit", 20);
  if (limit > 100) {
    throw new InputError("El parámetro limit no puede superar 100.");
  }
  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(skip)) {
    throw new InputError("La página solicitada excede el rango permitido.");
  }
  return { page, limit, skip };
}

function createListHandler(database, model) {
  return async (req, res, next) => {
    let pagination;
    try {
      pagination = parseListQuery(req.query);
    } catch (err) {
      if (err instanceof InputError) {
        return res.status(400).json({ error: err.message });
      }
      return next(err);
    }
    try {
      const [records, total] = await Promise.all([
        database[model].findMany({
          skip: pagination.skip,
          take: pagination.limit,
          orderBy: { id: "asc" },
        }),
        database[model].count(),
      ]);
      return res.status(200).json({
        data: toJsonSafe(records),
        page: pagination.page,
        limit: pagination.limit,
        total,
      });
    } catch (err) {
      return next(err);
    }
  };
}

function listHandler(model) {
  return createListHandler(prisma, model);
}

function createHandler(model) {
  return async (req, res, next) => {
    try {
      const created = await prisma[model].create({ data: req.body });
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

function crudHandlers(model, idType) {
  const findId = (req) => parseId(req.params.id, idType);
  return {
    listar: listHandler(model),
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
    crear: createHandler(model),
    actualizar: async (req, res, next) => {
      let id;
      try {
        id = findId(req);
      } catch (err) {
        return res.status(400).json({ error: err.message });
      }
      try {
        const record = await prisma[model].update({ where: { id }, data: req.body });
        return res.status(200).json(toJsonSafe(record));
      } catch (err) {
        return next(err);
      }
    },
    actualizarParcial: async (req, res, next) => {
      let id;
      try {
        id = findId(req);
      } catch (err) {
        return res.status(400).json({ error: err.message });
      }
      try {
        const record = await prisma[model].update({ where: { id }, data: req.body });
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

module.exports = {
  InputError,
  createHandler,
  createListHandler,
  crudHandlers,
  listHandler,
  parseId,
  parseListQuery,
  toJsonSafe,
};
