const bcrypt = require('bcryptjs');
const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class UsersService {
  static async create(data) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw AppError.conflict('البريد الإلكتروني مستخدم بالفعل');
    }

    const role = await prisma.role.findUnique({ where: { id: data.roleId } });
    if (!role) {
      throw AppError.badRequest('الدور غير موجود');
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
      include: { role: true },
    });

    const { password, refreshToken, ...result } = user;
    return result;
  }

  static async list({ page, limit, search, status, roleId, sortBy, sortOrder }) {
    const where = { deletedAt: null };

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    if (status) where.status = status;
    if (roleId) where.roleId = parseInt(roleId);

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: { role: true },
        orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    const sanitized = users.map(({ password, refreshToken, ...u }) => u);
    return { users: sanitized, total };
  }

  static async getById(id) {
    const user = await prisma.user.findFirst({
      where: { id, deletedAt: null },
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

    const { password, refreshToken, ...result } = user;
    return result;
  }

  static async update(id, data) {
    const user = await prisma.user.findFirst({ where: { id, deletedAt: null } });
    if (!user) {
      throw AppError.notFound('المستخدم غير موجود');
    }

    if (data.email && data.email !== user.email) {
      const existing = await prisma.user.findUnique({ where: { email: data.email } });
      if (existing) {
        throw AppError.conflict('البريد الإلكتروني مستخدم بالفعل');
      }
    }

    if (data.roleId) {
      const role = await prisma.role.findUnique({ where: { id: data.roleId } });
      if (!role) {
        throw AppError.badRequest('الدور غير موجود');
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      include: { role: true },
    });

    const { password, refreshToken, ...result } = updated;
    return result;
  }

  static async softDelete(id) {
    const user = await prisma.user.findFirst({ where: { id, deletedAt: null } });
    if (!user) {
      throw AppError.notFound('المستخدم غير موجود');
    }

    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'inactive' },
    });
  }

  static async toggleStatus(id, status) {
    const user = await prisma.user.findFirst({ where: { id, deletedAt: null } });
    if (!user) {
      throw AppError.notFound('المستخدم غير موجود');
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { status },
      include: { role: true },
    });

    const { password, refreshToken, ...result } = updated;
    return result;
  }
}

module.exports = UsersService;

