const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class RolesService {
  static async create(data) {
    const { permissionIds, ...roleData } = data;

    const existing = await prisma.role.findUnique({ where: { name: roleData.name } });
    if (existing) throw AppError.conflict('اسم الدور موجود بالفعل');

    const role = await prisma.role.create({
      data: {
        ...roleData,
        permissions: permissionIds?.length
          ? { create: permissionIds.map((pid) => ({ permissionId: pid })) }
          : undefined,
      },
      include: { permissions: { include: { permission: true } } },
    });

    return role;
  }

  static async list() {
    return prisma.role.findMany({
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  static async getById(id) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: {
        permissions: { include: { permission: true } },
        _count: { select: { users: true } },
      },
    });
    if (!role) throw AppError.notFound('الدور غير موجود');
    return role;
  }

  static async update(id, data) {
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) throw AppError.notFound('الدور غير موجود');
    if (role.isSystem && data.name && data.name !== role.name) {
      throw AppError.badRequest('لا يمكن تغيير اسم دور النظام');
    }

    const { permissionIds, ...roleData } = data;

    // Update role
    await prisma.role.update({ where: { id }, data: roleData });

    // Update permissions if provided
    if (permissionIds !== undefined) {
      await prisma.rolePermission.deleteMany({ where: { roleId: id } });
      if (permissionIds.length > 0) {
        await prisma.rolePermission.createMany({
          data: permissionIds.map((pid) => ({ roleId: id, permissionId: pid })),
        });
      }
    }

    return prisma.role.findUnique({
      where: { id },
      include: { permissions: { include: { permission: true } } },
    });
  }

  static async remove(id) {
    const role = await prisma.role.findUnique({
      where: { id },
      include: { _count: { select: { users: true } } },
    });
    if (!role) throw AppError.notFound('الدور غير موجود');
    if (role.isSystem) throw AppError.badRequest('لا يمكن حذف دور النظام');
    if (role._count.users > 0) throw AppError.badRequest('لا يمكن حذف دور مرتبط بمستخدمين');

    await prisma.rolePermission.deleteMany({ where: { roleId: id } });
    await prisma.role.delete({ where: { id } });
  }

  static async listPermissions() {
    return prisma.permission.findMany({ orderBy: { module: 'asc' } });
  }
}

module.exports = RolesService;

