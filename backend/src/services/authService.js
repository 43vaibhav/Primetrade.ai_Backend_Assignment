const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Generate JWT access token
 */
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'taskflow-api',
    audience: 'taskflow-client',
  });
};

/**
 * Register a new user
 */
const registerUser = async ({ name, email, password, role }) => {
  // Check if email already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  // Create user (password hashed via Sequelize beforeCreate hook)
  const user = await User.create({ name, email, password, role: role || 'user' });
  const token = generateToken(user.id, user.role);

  return { user: user.toSafeObject(), token };
};

/**
 * Authenticate user and return token
 */
const loginUser = async ({ email, password }) => {
  // Find user by email
  const user = await User.findOne({ where: { email, isActive: true } });

  // Use consistent error message to prevent user enumeration
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  // Update last login timestamp
  await user.update({ lastLoginAt: new Date() });

  const token = generateToken(user.id, user.role);
  return { user: user.toSafeObject(), token };
};

/**
 * Get current user profile
 */
const getProfile = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError('User not found.', 404);
  return user.toSafeObject();
};

module.exports = { registerUser, loginUser, getProfile };
