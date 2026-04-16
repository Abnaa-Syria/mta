const express = require('express');
const router = express.Router();
const AuditLogsController = require('./audit-logs.controller');
const { authenticate, authorize } = require('../../shared/middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: AuditLogs
 *   description: سجل النشاط في النظام
 *
 * /audit-logs:
 *   get:
 *     tags: [AuditLogs]
 *     summary: قائمة سجلات النشاط (قابلة للتصفية حسب المستخدم، الموديول، النوع، التاريخ)
 */

router.get('/', authenticate, authorize('super_admin', 'admin'), AuditLogsController.list);

module.exports = router;

