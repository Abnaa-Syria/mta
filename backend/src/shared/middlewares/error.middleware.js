const config = require('../../config');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'خطأ في الخادم';
  let errors = err.errors || null;

  // Prisma known errors
  if (err.code === 'P2002') {
    statusCode = 409;
    message = 'هذا السجل موجود بالفعل';
    const target = err.meta?.target;
    if (target) {
      errors = [{ field: target, message: `القيمة مكررة في الحقل: ${target}` }];
    }
  }

  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'السجل غير موجود';
  }

  // Multer file errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'حجم الملف يتجاوز الحد المسموح';
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    statusCode = 400;
    message = 'حقل الملف غير متوقع';
  }

  const response = {
    success: false,
    message,
  };

  if (errors) response.errors = errors;

  // Stack trace in dev mode only
  if (config.isDev) {
    response.stack = err.stack;
  }

  // Log error
  console.error(`[ERROR] ${statusCode} - ${message}`, config.isDev ? err.stack : '');

  res.status(statusCode).json(response);
};

/**
 * 404 handler
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `المسار غير موجود: ${req.originalUrl}`,
  });
};

module.exports = { errorHandler, notFoundHandler };

