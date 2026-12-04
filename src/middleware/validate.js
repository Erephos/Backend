function validate(schema, target = "body") {
  return (req, res, next) => {
    const input = target === "body" ? (req.body ?? {}) : req[target];
    const result = schema.safeParse(input);

    if (!result.success) {
      return res.status(400).json({
        error: "Datos de entrada inválidos.",
        details: result.error.issues.map((issue) => ({
          field: issue.path.length === 0 ? "_root" : issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    if (target !== "query") {
      req[target] = result.data;
    }
    return next();
  };
}

module.exports = validate;
