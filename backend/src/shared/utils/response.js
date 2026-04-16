/**
 * Standardized API response formatters
 */

class ApiResponse {
  static success(res, { data = null, message = 'تمت العملية بنجاح', statusCode = 200, meta = null }) {
    const response = {
      success: true,
      message,
      data,
    };
    if (meta) response.meta = meta;
    return res.status(statusCode).json(response);
  }

  static created(res, { data = null, message = 'تم الإنشاء بنجاح' }) {
    return ApiResponse.success(res, { data, message, statusCode: 201 });
  }

  static paginated(res, { data, page, limit, total, message = 'تم جلب البيانات بنجاح' }) {
    const totalPages = Math.ceil(total / limit);
    return ApiResponse.success(res, {
      data,
      message,
      meta: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages,
      },
    });
  }

  static error(res, { message = 'حدث خطأ', statusCode = 500, errors = null }) {
    const response = {
      success: false,
      message,
    };
    if (errors) response.errors = errors;
    return res.status(statusCode).json(response);
  }

  static badRequest(res, { message = 'بيانات غير صالحة', errors = null }) {
    return ApiResponse.error(res, { message, statusCode: 400, errors });
  }

  static unauthorized(res, { message = 'غير مصرح' }) {
    return ApiResponse.error(res, { message, statusCode: 401 });
  }

  static forbidden(res, { message = 'ليس لديك صلاحية' }) {
    return ApiResponse.error(res, { message, statusCode: 403 });
  }

  static notFound(res, { message = 'غير موجود' }) {
    return ApiResponse.error(res, { message, statusCode: 404 });
  }

  static conflict(res, { message = 'تعارض في البيانات' }) {
    return ApiResponse.error(res, { message, statusCode: 409 });
  }
}

module.exports = ApiResponse;

