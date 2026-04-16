const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/prisma');
const config = require('../../config');
const AppError = require('../../shared/utils/AppError');

class AuthService {
  static generateTokens(userId) {
    const accessToken = jwt.sign({ userId }, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
    const refreshToken = jwt.sign({ userId }, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiresIn,
    });
    return { accessToken, refreshToken };
  }

  static async login(email, password) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    if (!user || user.deletedAt) {
      throw AppError.unauthorized('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }

    if (user.status !== 'active') {
      throw AppError.unauthorized('الحساب غير فعال. تواصل مع المسؤول');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw AppError.unauthorized('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }

    const tokens = AuthService.generateTokens(user.id);

    // Save refresh token and update last login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        refreshToken: tokens.refreshToken,
        lastLoginAt: new Date(),
      },
    });

    const { password: _, refreshToken: __, ...userData } = user;

    return {
      user: {
        ...userData,
        permissions: user.role?.permissions?.map((rp) => rp.permission.key) || [],
      },
      ...tokens,
    };
  }

  static async logout(userId) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  static async refreshToken(token) {
    try {
      const decoded = jwt.verify(token, config.jwt.refreshSecret);

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || user.refreshToken !== token || user.status !== 'active') {
        throw AppError.unauthorized('رمز التحديث غير صالح');
      }

      const tokens = AuthService.generateTokens(user.id);

      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: tokens.refreshToken },
      });

      return tokens;
    } catch (error) {
      if (error.isOperational) throw error;
      throw AppError.unauthorized('رمز التحديث غير صالح أو منتهي');
    }
  }

  static async changePassword(userId, currentPassword, newPassword) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw AppError.notFound('المستخدم غير موجود');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw AppError.badRequest('كلمة المرور الحالية غير صحيحة');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword, refreshToken: null },
    });
  }

  static async getProfile(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    if (!user) {
      throw AppError.notFound('المستخدم غير موجود');
    }

    const { password, refreshToken, ...userData } = user;
    return {
      ...userData,
      permissions: user.role?.permissions?.map((rp) => rp.permission.key) || [],
    };
  }
}

module.exports = AuthService;

