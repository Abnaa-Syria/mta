const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');
const { getStartOfDay, getEndOfDay } = require('../../shared/helpers/date.helper');

class AppointmentsService {
  static async create(data, userId) {
    return prisma.appointment.create({
      data: { ...data, createdById: userId },
      include: { createdBy: { select: { id: true, fullName: true } } },
    });
  }

  static async list({ page, limit, search, status, dateFrom, dateTo, sortBy, sortOrder }) {
    const where = { deletedAt: null };

    if (search) {
      where.OR = [
        { personName: { contains: search } },
        { doctorName: { contains: search } },
        { department: { contains: search } },
        { location: { contains: search } },
      ];
    }
    if (status) where.status = status;
    if (dateFrom || dateTo) {
      where.appointmentDate = {};
      if (dateFrom) where.appointmentDate.gte = new Date(dateFrom);
      if (dateTo) where.appointmentDate.lte = new Date(dateTo);
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: { createdBy: { select: { id: true, fullName: true } } },
        orderBy: { [sortBy || 'appointmentDate']: sortOrder || 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.appointment.count({ where }),
    ]);

    return { appointments, total };
  }

  static async getById(id) {
    const appt = await prisma.appointment.findFirst({
      where: { id, deletedAt: null },
      include: { createdBy: { select: { id: true, fullName: true } } },
    });
    if (!appt) throw AppError.notFound('الموعد غير موجود');
    return appt;
  }

  static async update(id, data) {
    const appt = await prisma.appointment.findFirst({ where: { id, deletedAt: null } });
    if (!appt) throw AppError.notFound('الموعد غير موجود');

    return prisma.appointment.update({
      where: { id },
      data,
      include: { createdBy: { select: { id: true, fullName: true } } },
    });
  }

  static async softDelete(id) {
    const appt = await prisma.appointment.findFirst({ where: { id, deletedAt: null } });
    if (!appt) throw AppError.notFound('الموعد غير موجود');
    await prisma.appointment.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  static async getTodayAppointments() {
    const start = getStartOfDay();
    const end = getEndOfDay();
    return prisma.appointment.findMany({
      where: {
        appointmentDate: { gte: start, lte: end },
        deletedAt: null,
        status: { not: 'cancelled' },
      },
      include: { createdBy: { select: { id: true, fullName: true } } },
      orderBy: { appointmentTime: 'asc' },
    });
  }

  static async getUpcoming(days = 7) {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + days);

    return prisma.appointment.findMany({
      where: {
        appointmentDate: { gte: start, lte: end },
        deletedAt: null,
        status: 'scheduled',
      },
      include: { createdBy: { select: { id: true, fullName: true } } },
      orderBy: { appointmentDate: 'asc' },
      take: 20,
    });
  }

  static async getSummary() {
    const start = getStartOfDay();
    const end = getEndOfDay();
    const upcoming = new Date();
    upcoming.setDate(upcoming.getDate() + 7);

    const [total, today, upcomingCount, completed, cancelled] = await Promise.all([
      prisma.appointment.count({ where: { deletedAt: null } }),
      prisma.appointment.count({ where: { appointmentDate: { gte: start, lte: end }, deletedAt: null } }),
      prisma.appointment.count({ where: { appointmentDate: { gte: new Date(), lte: upcoming }, status: 'scheduled', deletedAt: null } }),
      prisma.appointment.count({ where: { status: 'completed', deletedAt: null } }),
      prisma.appointment.count({ where: { status: 'cancelled', deletedAt: null } }),
    ]);
    return { total, today, upcoming: upcomingCount, completed, cancelled };
  }
}

module.exports = AppointmentsService;

