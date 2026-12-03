function validate(schema, target = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return res.status(400).json({
        error: "Datos de entrada inválidos.",
        details: result.error.issues.map((issue) => ({
          field: issue.path.length === 0 ? "_root" : issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req[target] = result.data;
    return next();
  };
}

module.exports = validate;
