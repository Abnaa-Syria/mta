const prisma = require('../../config/prisma');

/**
 * Shared audit logging service
 */
class AuditService {
  static async log({ userId, action, module, recordId = null, details = null, ipAddress = null }) {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          action,
          module,
          recordId: recordId ? String(recordId) : null,
          details: details ? JSON.stringify(details) : null,
          ipAddress,
        },
      });
    } catch (error) {
      // Don't throw - audit log failure should not break main operations
      console.error('[AUDIT LOG ERROR]', error.message);
    }
  }
}

module.exports = AuditService;

