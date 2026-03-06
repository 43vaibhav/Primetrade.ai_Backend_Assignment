const authService = require('../services/authService');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/v1/auth/register
 * Register a new user
 */
const register = async (req, res, next) => {
  try {
    const { user, token } = await authService.registerUser(req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Account created successfully.',
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/login
 * Authenticate user and return JWT
 */
const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.loginUser(req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful.',
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/auth/me
 * Get current authenticated user's profile
 */
const getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Profile retrieved successfully.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/auth/logout
 * Logout (client-side token removal; server just confirms)
 */
const logout = (req, res) => {
  sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully. Please remove your token on the client.',
  });
};

module.exports = { register, login, getMe, logout };
