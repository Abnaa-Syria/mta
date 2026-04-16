const express = require('express');
const router = express.Router();
const DashboardController = require('./dashboard.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: ملخص لوحة التحكم والاحصائيات
 *
 * /dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: إحضار ملخص لوحة التحكم (مهام، مواعيد، موظفين، مركبات، مالية، مخزون، إشعارات)
 */

router.get('/summary', authenticate, DashboardController.getSummary);

module.exports = router;

