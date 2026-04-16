const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class NotificationsService {
  static async list(userId, { page, limit, isRead }) {
    const where = { userId };
    if (isRead !== undefined) where.isRead = isRead === 'true' || isRead === true;

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return { notifications, total, unreadCount };
  }

  static async markAsRead(id, userId) {
    const notif = await prisma.notification.findFirst({ where: { id, userId } });
    if (!notif) throw AppError.notFound('الإشعار غير موجود');
    return prisma.notification.update({ where: { id }, data: { isRead: true } });
  }

  static async markAllAsRead(userId) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  static async getUnreadCount(userId) {
    return prisma.notification.count({ where: { userId, isRead: false } });
  }
}

module.exports = NotificationsService;

