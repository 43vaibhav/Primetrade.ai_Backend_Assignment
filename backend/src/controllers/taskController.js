const taskService = require('../services/taskService');
const { sendSuccess } = require('../utils/response');

/**
 * POST /api/v1/tasks
 * Create a new task
 */
const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body, req.user.id);
    sendSuccess(res, { statusCode: 201, message: 'Task created successfully.', data: { task } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks
 * Get all tasks (filtered by role)
 */
const getAllTasks = async (req, res, next) => {
  try {
    const { tasks, meta } = await taskService.getAllTasks(req.query, req.user);
    sendSuccess(res, { statusCode: 200, message: 'Tasks retrieved successfully.', data: { tasks }, meta });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/tasks/:id
 * Get a single task by ID
 */
const getTaskById = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const task = await taskService.getTaskById(req.params.id, req.user.id, !isAdmin);
    sendSuccess(res, { statusCode: 200, message: 'Task retrieved successfully.', data: { task } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/tasks/:id
 * Update a task
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.body, req.user);
    sendSuccess(res, { statusCode: 200, message: 'Task updated successfully.', data: { task } });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/tasks/:id
 * Delete a task
 */
const deleteTask = async (req, res, next) => {
  try {
    const result = await taskService.deleteTask(req.params.id, req.user);
    sendSuccess(res, { statusCode: 200, message: 'Task deleted successfully.', data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask };
