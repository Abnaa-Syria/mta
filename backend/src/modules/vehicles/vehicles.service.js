const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class VehiclesService {
  static async create(data) {
    return prisma.vehicle.create({ data });
  }

  static async list({ page, limit, search, status, expiryType, expiryDays, sortBy, sortOrder }) {
    const where = { deletedAt: null };

    if (search) {
      where.OR = [
        { vehicleNameOrModel: { contains: search } },
        { plateNumber: { contains: search } },
        { brand: { contains: search } },
      ];
    }
    if (status) where.status = status;

    if (expiryType) {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + (expiryDays || 30));
      const dateFilter = { lte: futureDate, gte: new Date() };
      if (expiryType === 'registration') where.registrationExpiryDate = dateFilter;
      if (expiryType === 'insurance') where.insuranceExpiryDate = dateFilter;
      if (expiryType === 'inspection') where.periodicInspectionExpiryDate = dateFilter;
    }

    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.vehicle.count({ where }),
    ]);

    return { vehicles, total };
  }

  static async getById(id) {
    const vehicle = await prisma.vehicle.findFirst({ where: { id, deletedAt: null } });
    if (!vehicle) throw AppError.notFound('المركبة غير موجودة');
    return vehicle;
  }

  static async update(id, data) {
    const vehicle = await prisma.vehicle.findFirst({ where: { id, deletedAt: null } });
    if (!vehicle) throw AppError.notFound('المركبة غير موجودة');
    return prisma.vehicle.update({ where: { id }, data });
  }

  static async softDelete(id) {
    const vehicle = await prisma.vehicle.findFirst({ where: { id, deletedAt: null } });
    if (!vehicle) throw AppError.notFound('المركبة غير موجودة');
    await prisma.vehicle.update({ where: { id }, data: { deletedAt: new Date(), status: 'inactive' } });
  }

  static async getExpiryAlerts(days = 30) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    const now = new Date();

    const [registrationExpiring, insuranceExpiring, inspectionExpiring] = await Promise.all([
      prisma.vehicle.findMany({
        where: { deletedAt: null, status: 'active', registrationExpiryDate: { lte: futureDate, gte: now } },
        orderBy: { registrationExpiryDate: 'asc' },
      }),
      prisma.vehicle.findMany({
        where: { deletedAt: null, status: 'active', insuranceExpiryDate: { lte: futureDate, gte: now } },
        orderBy: { insuranceExpiryDate: 'asc' },
      }),
      prisma.vehicle.findMany({
        where: { deletedAt: null, status: 'active', periodicInspectionExpiryDate: { lte: futureDate, gte: now } },
        orderBy: { periodicInspectionExpiryDate: 'asc' },
      }),
    ]);

    return { registrationExpiring, insuranceExpiring, inspectionExpiring };
  }
}

module.exports = VehiclesService;

