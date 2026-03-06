const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

/**
 * Handle Sequelize unique constraint errors
 */
const handleSequelizeUniqueError = (err) => {
  const field = err.errors?.[0]?.path || 'field';
  const message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
  return new AppError(message, 409);
};

/**
 * Handle Sequelize validation errors
 */
const handleSequelizeValidationError = (err) => {
  const messages = err.errors.map((e) => e.message);
  return new AppError(`Validation failed: ${messages.join('. ')}`, 400);
};

/**
 * Handle JWT errors
 */
const handleJWTError = () => new AppError('Invalid token. Please log in again.', 401);
const handleJWTExpiredError = () => new AppError('Your session has expired. Please log in again.', 401);

/**
 * Send detailed error in development
 */
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
  });
};

/**
 * Send safe error in production
 */
const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    // Trusted error: send safe message to client
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  } else {
    // Programming/unknown error: don't leak details
    logger.error('UNEXPECTED ERROR:', err);
    res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again later.',
    });
  }
};

/**
 * Global error handler middleware
 */
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  logger.error(`${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err, message: err.message };

    // Handle specific error types
    if (err.name === 'SequelizeUniqueConstraintError') error = handleSequelizeUniqueError(err);
    if (err.name === 'SequelizeValidationError') error = handleSequelizeValidationError(err);
    if (err.name === 'JsonWebTokenError') error = handleJWTError();
    if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

    sendErrorProd(error, res);
  }
};

module.exports = globalErrorHandler;
