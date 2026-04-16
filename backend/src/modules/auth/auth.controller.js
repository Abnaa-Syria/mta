const AuthService = require('./auth.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class AuthController {
  static login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);

    await AuditService.log({
      userId: result.user.id,
      action: 'login',
      module: 'auth',
      ipAddress: req.ip,
    });

    return ApiResponse.success(res, {
      data: result,
      message: 'تم تسجيل الدخول بنجاح',
    });
  });

  static logout = asyncHandler(async (req, res) => {
    await AuthService.logout(req.user.id);

    await AuditService.log({
      userId: req.user.id,
      action: 'logout',
      module: 'auth',
      ipAddress: req.ip,
    });

    return ApiResponse.success(res, {
      message: 'تم تسجيل الخروج بنجاح',
    });
  });

  static getProfile = asyncHandler(async (req, res) => {
    const profile = await AuthService.getProfile(req.user.id);
    return ApiResponse.success(res, {
      data: profile,
      message: 'تم جلب الملف الشخصي بنجاح',
    });
  });

  static changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    await AuthService.changePassword(req.user.id, currentPassword, newPassword);

    await AuditService.log({
      userId: req.user.id,
      action: 'update',
      module: 'auth',
      details: { action: 'change_password' },
      ipAddress: req.ip,
    });

    return ApiResponse.success(res, {
      message: 'تم تغيير كلمة المرور بنجاح',
    });
  });

  static refreshToken = asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const tokens = await AuthService.refreshToken(refreshToken);
    return ApiResponse.success(res, {
      data: tokens,
      message: 'تم تحديث الرمز بنجاح',
    });
  });
}

module.exports = AuthController;

