const bcrypt = require('bcryptjs');
const prisma = require('../../config/prisma');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const AppError = require('../../shared/utils/AppError');
const asyncHandler = require('../../shared/utils/asyncHandler');

class ProfileController {
  static getProfile = asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { role: true },
    });
    const { password, refreshToken, ...profile } = user;
    return ApiResponse.success(res, { data: profile });
  });

  static updateProfile = asyncHandler(async (req, res) => {
    const { fullName, phone } = req.body;
    const data = {};
    if (fullName) data.fullName = fullName;
    if (phone !== undefined) data.phone = phone;
    if (req.file) data.avatar = req.file.filename;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data,
      include: { role: true },
    });
    const { password, refreshToken, ...profile } = user;
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'profile', details: data, ipAddress: req.ip });
    return ApiResponse.success(res, { data: profile, message: 'تم تحديث الملف الشخصي بنجاح' });
  });

  static changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) throw AppError.badRequest('كلمة المرور الحالية غير صحيحة');

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword },
    });

    await AuditService.log({ userId: req.user.id, action: 'update', module: 'profile', details: { action: 'change_password' }, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم تغيير كلمة المرور بنجاح' });
  });
}

module.exports = ProfileController;

