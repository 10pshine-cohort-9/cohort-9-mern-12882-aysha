const logger = require('../config/logger');
const ApiError = require('../utils/ApiError');

// Redacts share tokens from a URL before it's logged
const redactShareToken = (url) => url.replace(/(\/share\/)[^/?]+/i, '$1[REDACTED]');

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    error = new ApiError(statusCode, error.message || 'Internal Server Error', []);
  }

  logger.error(
    { err: error, path: redactShareToken(req.originalUrl), method: req.method },
    'Request failed with an exception'
  );

  return res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors || []
  });
};

module.exports = errorMiddleware;
