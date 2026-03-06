const AppError = require('../utils/AppError');

/**
 * Validation middleware factory using Joi schemas
 * @param {Object} schema - Joi schema object with body/query/params keys
 * @param {string} source - Which part of request to validate ('body', 'query', 'params')
 */
const validate = (schema) => {
  return (req, res, next) => {
    const validationTargets = {};
    if (schema.body) validationTargets.body = req.body;
    if (schema.query) validationTargets.query = req.query;
    if (schema.params) validationTargets.params = req.params;

    const errors = [];

    for (const [key, joiSchema] of Object.entries(schema)) {
      const { error, value } = joiSchema.validate(req[key], {
        abortEarly: false,   // Collect all errors, not just first
        stripUnknown: true,  // Remove unknown fields (security measure)
        convert: true,       // Convert types where possible
      });

      if (error) {
        const fieldErrors = error.details.map((d) => d.message.replace(/['"]/g, ''));
        errors.push(...fieldErrors);
      } else {
        req[key] = value; // Replace with sanitized/converted value
      }
    }

    if (errors.length > 0) {
      return next(new AppError(`Validation Error: ${errors.join('. ')}`, 400));
    }

    next();
  };
};

module.exports = validate;
