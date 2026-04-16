/**
 * Custom application error class
 */
class AppError extends Error {
  constructor(message, statusCode, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'بيانات غير صالحة', errors = null) {
    return new AppError(message, 400, errors);
  }

  static unauthorized(message = 'غير مصرح') {
    return new AppError(message, 401);
  }

  static forbidden(message = 'ليس لديك صلاحية') {
    return new AppError(message, 403);
  }

  static notFound(message = 'غير موجود') {
    return new AppError(message, 404);
  }

  static conflict(message = 'تعارض في البيانات') {
    return new AppError(message, 409);
  }

  static internal(message = 'خطأ في الخادم') {
    return new AppError(message, 500);
  }
}

module.exports = AppError;

