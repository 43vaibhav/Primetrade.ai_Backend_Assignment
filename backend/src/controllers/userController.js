const userService = require('../services/userService');
const { sendSuccess } = require('../utils/response');

/**
 * GET /api/v1/users
 * Get all users (admin only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { users, meta } = await userService.getAllUsers(req.query);
    sendSuccess(res, { statusCode: 200, message: 'Users retrieved successfully.', data: { users }, meta });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/users/:id
 * Get user by ID (admin or self)
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    sendSuccess(res, { statusCode: 200, message: 'User retrieved successfully.', data: { user } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/users/:id
 * Update user (admin or self)
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body, req.user);
    sendSuccess(res, { statusCode: 200, message: 'User updated successfully.', data: { user } });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/users/:id
 * Delete user (admin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const result = await userService.deleteUser(req.params.id);
    sendSuccess(res, { statusCode: 200, message: 'User deleted successfully.', data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/users/stats
 * Get platform stats (admin only)
 */
const getStats = async (req, res, next) => {
  try {
    const stats = await userService.getUserStats();
    sendSuccess(res, { statusCode: 200, message: 'Stats retrieved successfully.', data: { stats } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getStats };
