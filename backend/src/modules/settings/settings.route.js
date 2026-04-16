const express = require('express');
const router = express.Router();
const SettingsController = require('./settings.controller');
const { authenticate, authorize } = require('../../shared/middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Settings
 *   description: إعدادات النظام العامة
 *
 * /settings:
 *   get:
 *     tags: [Settings]
 *     summary: جميع الإعدادات
 *   put:
 *     tags: [Settings]
 *     summary: تحديث مجموعة من الإعدادات دفعة واحدة
 * /settings/{key}:
 *   get:
 *     tags: [Settings]
 *     summary: جلب إعداد محدد
 *   put:
 *     tags: [Settings]
 *     summary: تحديث إعداد واحد
 */

router.get('/', authenticate, SettingsController.getAll);
router.get('/:key', authenticate, SettingsController.getByKey);
router.put('/:key', authenticate, authorize('super_admin', 'admin'), SettingsController.update);
router.put('/', authenticate, authorize('super_admin', 'admin'), SettingsController.updateBulk);

module.exports = router;

