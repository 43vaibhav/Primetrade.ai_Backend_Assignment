const { User, Task } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Get all users (admin only)
 */
const getAllUsers = async ({ page = 1, limit = 10 }) => {
  const offset = (page - 1) * limit;
  const { count, rows } = await User.findAndCountAll({
    attributes: { exclude: ['password'] },
    limit,
    offset,
    order: [['createdAt', 'DESC']],
  });

  return {
    users: rows,
    meta: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit),
    },
  };
};

/**
 * Get user by ID
 */
const getUserById = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] },
  });
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

/**
 * Update user (admin or self)
 */
const updateUser = async (targetUserId, updates, requestingUser) => {
  // Only admin can change roles
  if (updates.role && requestingUser.role !== 'admin') {
    throw new AppError('Only administrators can change user roles.', 403);
  }

  // Users can only update their own profile
  if (requestingUser.role !== 'admin' && requestingUser.id !== targetUserId) {
    throw new AppError('You can only update your own profile.', 403);
  }

  const user = await User.findByPk(targetUserId);
  if (!user) throw new AppError('User not found.', 404);

  await user.update(updates);
  return user.toSafeObject();
};

/**
 * Delete user (admin only)
 */
const deleteUser = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError('User not found.', 404);
  await user.destroy();
  return { id: userId };
};

/**
 * Get user stats (admin only)
 */
const getUserStats = async () => {
  const totalUsers = await User.count();
  const adminCount = await User.count({ where: { role: 'admin' } });
  const totalTasks = await Task.count();

  return {
    totalUsers,
    regularUsers: totalUsers - adminCount,
    adminUsers: adminCount,
    totalTasks,
  };
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getUserStats };
