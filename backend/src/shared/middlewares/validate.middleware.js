const AppError = require('../utils/AppError');

/**
 * Joi validation middleware
 * @param {Object} schema - Joi schema object with optional body, params, query keys
 */
const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];

    ['body', 'params', 'query'].forEach((key) => {
      if (schema[key]) {
        const { error, value } = schema[key].validate(req[key], {
          abortEarly: false,
          stripUnknown: true,
          allowUnknown: false,
        });

        if (error) {
          error.details.forEach((detail) => {
            errors.push({
              field: detail.path.join('.'),
              message: detail.message,
            });
          });
        } else {
          req[key] = value;
        }
      }
    });

    if (errors.length > 0) {
      return next(AppError.badRequest('فشل التحقق من البيانات', errors));
    }

    next();
  };
};

module.exports = validate;

