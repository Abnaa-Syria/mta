const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class EmployeesService {
  static async create(data) {
    return prisma.employee.create({ data });
  }

  static async list({ page, limit, search, status, expiryType, expiryDays, sortBy, sortOrder }) {
    const where = { deletedAt: null };

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { profession: { contains: search } },
        { nationalIdOrIqamaNumber: { contains: search } },
        { phone: { contains: search } },
      ];
    }
    if (status) where.status = status;

    // Expiry filter
    if (expiryType) {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + (expiryDays || 30));
      if (expiryType === 'iqama') {
        where.iqamaExpiryDate = { lte: futureDate, gte: new Date() };
      } else if (expiryType === 'insurance') {
        where.medicalInsuranceExpiryDate = { lte: futureDate, gte: new Date() };
      }
    }

    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.employee.count({ where }),
    ]);

    return { employees, total };
  }

  static async getById(id) {
    const emp = await prisma.employee.findFirst({ where: { id, deletedAt: null } });
    if (!emp) throw AppError.notFound('الموظف غير موجود');
    return emp;
  }

  static async update(id, data) {
    const emp = await prisma.employee.findFirst({ where: { id, deletedAt: null } });
    if (!emp) throw AppError.notFound('الموظف غير موجود');
    return prisma.employee.update({ where: { id }, data });
  }

  static async softDelete(id) {
    const emp = await prisma.employee.findFirst({ where: { id, deletedAt: null } });
    if (!emp) throw AppError.notFound('الموظف غير موجود');
    await prisma.employee.update({ where: { id }, data: { deletedAt: new Date(), status: 'inactive' } });
  }

  static async getExpiryAlerts(days = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    const [iqamaExpiring, insuranceExpiring] = await Promise.all([
      prisma.employee.findMany({
        where: {
          deletedAt: null,
          status: 'active',
          iqamaExpiryDate: { lte: futureDate, gte: new Date() },
        },
        orderBy: { iqamaExpiryDate: 'asc' },
      }),
      prisma.employee.findMany({
        where: {
          deletedAt: null,
          status: 'active',
          medicalInsuranceExpiryDate: { lte: futureDate, gte: new Date() },
        },
        orderBy: { medicalInsuranceExpiryDate: 'asc' },
      }),
    ]);

    return { iqamaExpiring, insuranceExpiring };
  }
}

module.exports = EmployeesService;

