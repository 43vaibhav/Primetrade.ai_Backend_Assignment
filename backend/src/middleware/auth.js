const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Middleware: Verify JWT and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    // 1. Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please provide a valid token.', 401));
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Your session has expired. Please log in again.', 401));
      }
      return next(new AppError('Invalid token. Please log in again.', 401));
    }

    // 3. Check if user still exists
    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      return next(new AppError('User account not found or deactivated.', 401));
    }

    // 4. Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware factory: Restrict access to specific roles
 * Usage: authorize('admin') or authorize('admin', 'user')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(`Access denied. This resource requires ${roles.join(' or ')} privileges.`, 403)
      );
    }
    next();
  };
};

/**
 * Middleware: Ensure user can only access their own resources (or admin can access all)
 */
const authorizeOwnerOrAdmin = (resourceUserIdField = 'createdBy') => {
  return (req, res, next) => {
    // Admins bypass ownership check
    if (req.user.role === 'admin') return next();

    // For other resources, ownership is checked in the service/controller
    req.enforceOwnership = true;
    req.ownerField = resourceUserIdField;
    next();
  };
};

module.exports = { authenticate, authorize, authorizeOwnerOrAdmin };
