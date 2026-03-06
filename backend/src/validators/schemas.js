const Joi = require('joi');

// ─── Auth Schemas ────────────────────────────────────────────────────────────

const registerSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).trim().required().messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 100 characters',
      'any.required': 'Name is required',
    }),
    email: Joi.string().email().lowercase().trim().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string()
      .min(8)
      .max(128)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        'any.required': 'Password is required',
      }),
    role: Joi.string().valid('user', 'admin').default('user'),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required',
    }),
  }),
};

// ─── Task Schemas ─────────────────────────────────────────────────────────────

const createTaskSchema = {
  body: Joi.object({
    title: Joi.string().min(3).max(255).trim().required().messages({
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 255 characters',
      'any.required': 'Title is required',
    }),
    description: Joi.string().max(2000).trim().allow('', null).optional(),
    status: Joi.string().valid('todo', 'in_progress', 'done').default('todo'),
  }),
};

const updateTaskSchema = {
  body: Joi.object({
    title: Joi.string().min(3).max(255).trim().optional(),
    description: Joi.string().max(2000).trim().allow('', null).optional(),
    status: Joi.string().valid('todo', 'in_progress', 'done').optional(),
  }).min(1).messages({
    'object.min': 'At least one field must be provided for update',
  }),
  params: Joi.object({
    id: Joi.string().uuid().required().messages({
      'string.uuid': 'Task ID must be a valid UUID',
      'any.required': 'Task ID is required',
    }),
  }),
};

const taskIdSchema = {
  params: Joi.object({
    id: Joi.string().uuid().required().messages({
      'string.uuid': 'Task ID must be a valid UUID',
      'any.required': 'Task ID is required',
    }),
  }),
};

const taskQuerySchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string().valid('todo', 'in_progress', 'done').optional(),
    sortBy: Joi.string().valid('createdAt', 'updatedAt', 'title').default('createdAt'),
    sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC'),
    search: Joi.string().max(100).trim().optional(),
  }),
};

// ─── User Schemas ─────────────────────────────────────────────────────────────

const updateUserSchema = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).trim().optional(),
    email: Joi.string().email().lowercase().trim().optional(),
    password: Joi.string()
      .min(8)
      .max(128)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .optional(),
    role: Joi.string().valid('user', 'admin').optional(),
  }).min(1),
  params: Joi.object({
    id: Joi.string().uuid().required(),
  }),
};

const userIdSchema = {
  params: Joi.object({
    id: Joi.string().uuid().required().messages({
      'string.uuid': 'User ID must be a valid UUID',
    }),
  }),
};

module.exports = {
  registerSchema,
  loginSchema,
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  taskQuerySchema,
  updateUserSchema,
  userIdSchema,
};
