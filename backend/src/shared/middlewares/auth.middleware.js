const jwt = require('jsonwebtoken');
const config = require('../../config');
const prisma = require('../../config/prisma');
const AppError = require('../utils/AppError');

/**
 * Authenticate JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('يجب تسجيل الدخول أولاً');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user || user.status !== 'active') {
      throw AppError.unauthorized('الحساب غير فعال أو غير موجود');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      roleId: user.roleId,
      roleName: user.role?.name,
      permissions: user.role?.permissions?.map((rp) => rp.permission.key) || [],
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(AppError.unauthorized('رمز المصادقة غير صالح'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(AppError.unauthorized('انتهت صلاحية رمز المصادقة'));
    }
    next(error);
  }
};

/**
 * Authorize by role names
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized('يجب تسجيل الدخول أولاً'));
    }
    if (!roles.includes(req.user.roleName)) {
      return next(AppError.forbidden('ليس لديك صلاحية للوصول'));
    }
    next();
  };
};

/**
 * Check specific permissions
 */
const hasPermission = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(AppError.unauthorized('يجب تسجيل الدخول أولاً'));
    }
    // Super admin bypasses permission checks
    if (req.user.roleName === 'super_admin') {
      return next();
    }
    const userPermissions = req.user.permissions || [];
    const hasAll = requiredPermissions.every((p) => userPermissions.includes(p));
    if (!hasAll) {
      return next(AppError.forbidden('ليس لديك الصلاحية المطلوبة'));
    }
    next();
  };
};

module.exports = { authenticate, authorize, hasPermission };

