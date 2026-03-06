/**
 * Custom application error class for operational errors
 * Distinguishes between operational errors (expected) and programming errors (bugs)
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Flag to identify trusted errors

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
