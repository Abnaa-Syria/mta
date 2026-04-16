const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class TasksService {
  static async create(data, userId) {
    return prisma.task.create({
      data: { ...data, createdById: userId },
      include: { assignedTo: { select: { id: true, fullName: true } }, createdBy: { select: { id: true, fullName: true } } },
    });
  }

  static async list({ page, limit, search, status, priority, assignedToId, dateFrom, dateTo, sortBy, sortOrder }) {
    const where = { deletedAt: null };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedToId) where.assignedToId = parseInt(assignedToId);
    if (dateFrom || dateTo) {
      where.dueDate = {};
      if (dateFrom) where.dueDate.gte = new Date(dateFrom);
      if (dateTo) where.dueDate.lte = new Date(dateTo);
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          assignedTo: { select: { id: true, fullName: true } },
          createdBy: { select: { id: true, fullName: true } },
        },
        orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);

    return { tasks, total };
  }

  static async getById(id) {
    const task = await prisma.task.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignedTo: { select: { id: true, fullName: true, email: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    });
    if (!task) throw AppError.notFound('المهمة غير موجودة');
    return task;
  }

  static async update(id, data) {
    const task = await prisma.task.findFirst({ where: { id, deletedAt: null } });
    if (!task) throw AppError.notFound('المهمة غير موجودة');

    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignedTo: { select: { id: true, fullName: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    });
  }

  static async updateStatus(id, status) {
    const task = await prisma.task.findFirst({ where: { id, deletedAt: null } });
    if (!task) throw AppError.notFound('المهمة غير موجودة');

    return prisma.task.update({
      where: { id },
      data: { status },
      include: {
        assignedTo: { select: { id: true, fullName: true } },
        createdBy: { select: { id: true, fullName: true } },
      },
    });
  }

  static async softDelete(id) {
    const task = await prisma.task.findFirst({ where: { id, deletedAt: null } });
    if (!task) throw AppError.notFound('المهمة غير موجودة');
    await prisma.task.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  static async getSummary() {
    const [total, pending, inProgress, completed, cancelled] = await Promise.all([
      prisma.task.count({ where: { deletedAt: null } }),
      prisma.task.count({ where: { status: 'pending', deletedAt: null } }),
      prisma.task.count({ where: { status: 'in_progress', deletedAt: null } }),
      prisma.task.count({ where: { status: 'completed', deletedAt: null } }),
      prisma.task.count({ where: { status: 'cancelled', deletedAt: null } }),
    ]);
    return { total, pending, inProgress, completed, cancelled };
  }
}

module.exports = TasksService;

