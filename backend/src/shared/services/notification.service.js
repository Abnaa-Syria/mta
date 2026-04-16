const prisma = require('../../config/prisma');

/**
 * Shared notification service
 */
class NotificationService {
  static async create({ userId, title, body, type = 'system', relatedId = null }) {
    try {
      return await prisma.notification.create({
        data: {
          userId,
          title,
          body,
          type,
          relatedId: relatedId ? String(relatedId) : null,
        },
      });
    } catch (error) {
      console.error('[NOTIFICATION ERROR]', error.message);
      return null;
    }
  }

  static async createBulk(notifications) {
    try {
      return await prisma.notification.createMany({
        data: notifications.map((n) => ({
          userId: n.userId,
          title: n.title,
          body: n.body,
          type: n.type || 'system',
          relatedId: n.relatedId ? String(n.relatedId) : null,
        })),
      });
    } catch (error) {
      console.error('[NOTIFICATION BULK ERROR]', error.message);
      return null;
    }
  }
}

module.exports = NotificationService;

