const prisma = require('../../config/prisma');

class AuditLogsService {
  static async list({ page, limit, userId, module, action, dateFrom, dateTo, sortOrder }) {
    const where = {};

    if (userId) where.userId = parseInt(userId);
    if (module) where.module = module;
    if (action) where.action = action;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, fullName: true, email: true } } },
        orderBy: { createdAt: sortOrder || 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { logs, total };
  }
}

module.exports = AuditLogsService;

