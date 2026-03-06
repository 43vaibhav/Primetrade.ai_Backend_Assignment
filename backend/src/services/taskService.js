const { Task, User } = require('../models');
const { Op } = require('sequelize');
const AppError = require('../utils/AppError');

/**
 * Create a new task
 */
const createTask = async ({ title, description, status }, userId) => {
  const task = await Task.create({ title, description, status, createdBy: userId });
  return getTaskById(task.id, userId, false); // Re-fetch with associations
};

/**
 * Get all tasks with pagination, filtering, and search
 * Admin gets all tasks; regular users get only their own
 */
const getAllTasks = async ({ page = 1, limit = 10, status, sortBy = 'createdAt', sortOrder = 'DESC', search }, user) => {
  const offset = (page - 1) * limit;
  const where = {};

  // Role-based filtering
  if (user.role !== 'admin') {
    where.createdBy = user.id;
  }

  // Status filter
  if (status) where.status = status;

  // Search by title or description
  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Task.findAndCountAll({
    where,
    limit,
    offset,
    order: [[sortBy, sortOrder]],
    include: [
      {
        model: User,
        as: 'creator',
        attributes: ['id', 'name', 'email'],
      },
    ],
  });

  return {
    tasks: rows,
    meta: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit),
      hasNext: page * limit < count,
      hasPrev: page > 1,
    },
  };
};

/**
 * Get single task by ID
 */
const getTaskById = async (taskId, userId, checkOwnership = true) => {
  const task = await Task.findByPk(taskId, {
    include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
  });

  if (!task) throw new AppError('Task not found.', 404);

  // Ownership check for non-admin users
  if (checkOwnership && task.createdBy !== userId) {
    throw new AppError('You do not have permission to access this task.', 403);
  }

  return task;
};

/**
 * Update task
 */
const updateTask = async (taskId, updates, user) => {
  const task = await Task.findByPk(taskId);
  if (!task) throw new AppError('Task not found.', 404);

  // Only owner or admin can update
  if (user.role !== 'admin' && task.createdBy !== user.id) {
    throw new AppError('You do not have permission to update this task.', 403);
  }

  await task.update(updates);
  return getTaskById(task.id, user.id, false);
};

/**
 * Delete task
 */
const deleteTask = async (taskId, user) => {
  const task = await Task.findByPk(taskId);
  if (!task) throw new AppError('Task not found.', 404);

  // Only owner or admin can delete
  if (user.role !== 'admin' && task.createdBy !== user.id) {
    throw new AppError('You do not have permission to delete this task.', 403);
  }

  await task.destroy();
  return { id: taskId };
};

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask };
