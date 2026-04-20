function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Recurso nao encontrado.",
    path: req.originalUrl,
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const connectionErrors = new Set([
    "PROTOCOL_CONNECTION_LOST",
    "ECONNREFUSED",
    "ETIMEDOUT",
    "ENOTFOUND",
  ]);

  const sqlConstraintErrors = new Set([
    "ER_ROW_IS_REFERENCED_2",
    "ER_NO_REFERENCED_ROW_2",
  ]);

  let status = error.status || 500;
  if (connectionErrors.has(error.code)) status = 503;
  if (sqlConstraintErrors.has(error.code)) status = 409;

  const payload = {
    error:
      error.publicMessage ||
      (connectionErrors.has(error.code)
        ? "Falha de conexao com banco de dados."
        : "Erro interno no servidor."),
    path: req.originalUrl,
  };

  if (process.env.NODE_ENV !== "production") {
    payload.details = error.message;
    if (error.code) payload.code = error.code;
  }

  res.status(status).json(payload);
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
