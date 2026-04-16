const NotificationsService = require('./notifications.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class NotificationsController {
  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, isRead } = req.query;
    const { notifications, total, unreadCount } = await NotificationsService.list(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit),
      isRead,
    });
    return ApiResponse.paginated(res, {
      data: { notifications, unreadCount },
      page,
      limit: parseInt(limit),
      total,
    });
  });

  static markAsRead = asyncHandler(async (req, res) => {
    await NotificationsService.markAsRead(parseInt(req.params.id), req.user.id);
    return ApiResponse.success(res, { message: 'تم تعليم الإشعار كمقروء' });
  });

  static markAllAsRead = asyncHandler(async (req, res) => {
    await NotificationsService.markAllAsRead(req.user.id);
    return ApiResponse.success(res, { message: 'تم تعليم جميع الإشعارات كمقروءة' });
  });

  static unreadCount = asyncHandler(async (req, res) => {
    const count = await NotificationsService.getUnreadCount(req.user.id);
    return ApiResponse.success(res, { data: { unreadCount: count } });
  });
}

module.exports = NotificationsController;

