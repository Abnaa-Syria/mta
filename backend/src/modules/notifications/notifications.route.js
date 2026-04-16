const express = require('express');
const router = express.Router();
const NotificationsController = require('./notifications.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: إدارة الإشعارات داخل النظام
 *
 * /notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: قائمة الإشعارات للمستخدم الحالي
 * /notifications/unread-count:
 *   get:
 *     tags: [Notifications]
 *     summary: عدد الإشعارات غير المقروءة
 * /notifications/{id}/read:
 *   patch:
 *     tags: [Notifications]
 *     summary: تعليم إشعار كمقروء
 * /notifications/read-all:
 *   patch:
 *     tags: [Notifications]
 *     summary: تعليم جميع الإشعارات كمقروءة
 */

router.get('/', authenticate, NotificationsController.list);
router.get('/unread-count', authenticate, NotificationsController.unreadCount);
router.patch('/:id/read', authenticate, NotificationsController.markAsRead);
router.patch('/read-all', authenticate, NotificationsController.markAllAsRead);

module.exports = router;

