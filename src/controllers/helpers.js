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

function createListHandler(database, model, options = {}) {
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
      const where = options.buildWhere ? options.buildWhere(req.query) : undefined;
      const hasWhere = where && Object.keys(where).length > 0;
      const queryOptions = {
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { id: "asc" },
        ...(hasWhere ? { where } : {}),
        ...(options.include ? { include: options.include } : {}),
      };
      const countPromise = hasWhere
        ? database[model].count({ where })
        : database[model].count();
      const [records, total] = await Promise.all([
        database[model].findMany(queryOptions),
        countPromise,
      ]);
      return res.status(200).json({
        data: toJsonSafe(records),
        meta: {
          page: pagination.page,
          limit: pagination.limit,
          total,
          totalPages: Math.ceil(total / pagination.limit),
        },
      });
    } catch (err) {
      return next(err);
    }
  };
}

function listHandler(model, options) {
  return createListHandler(prisma, model, options);
}

function createHandler(database, model, options = {}) {
  return async (req, res, next) => {
    try {
      const created = await database[model].create({
        data: req.body,
        ...(options.include ? { include: options.include } : {}),
      });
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

function createCrudHandlers(database, model, idType, options = {}) {
  const findId = (req) => parseId(req.params.id, idType);
  return {
    listar: createListHandler(database, model, options),
    obtener: async (req, res, next) => {
      let id;
      try {
        id = findId(req);
      } catch (err) {
        return res.status(400).json({ error: err.message });
      }
      try {
        const record = await database[model].findUnique({
          where: { id },
          ...(options.include ? { include: options.include } : {}),
        });
        if (!record) {
          return res.status(404).json({ error: "Registro no encontrado." });
        }
        return res.status(200).json(toJsonSafe(record));
      } catch (err) {
        return next(err);
      }
    },
    crear: createHandler(database, model, options),
    actualizar: async (req, res, next) => {
      let id;
      try {
        id = findId(req);
      } catch (err) {
        return res.status(400).json({ error: err.message });
      }
      try {
        const record = await database[model].update({
          where: { id },
          data: req.body,
          ...(options.include ? { include: options.include } : {}),
        });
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
        const record = await database[model].update({
          where: { id },
          data: req.body,
          ...(options.include ? { include: options.include } : {}),
        });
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
        await database[model].delete({ where: { id } });
        return res.status(204).end();
      } catch (err) {
        return next(err);
      }
    },
  };
}

function crudHandlers(model, idType, options = {}) {
  return createCrudHandlers(prisma, model, idType, options);
}

module.exports = {
  InputError,
  createHandler,
  createCrudHandlers,
  createListHandler,
  crudHandlers,
  listHandler,
  parseId,
  parseListQuery,
  toJsonSafe,
};
