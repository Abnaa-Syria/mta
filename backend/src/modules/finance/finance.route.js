const express = require('express');
const router = express.Router();
const FinanceController = require('./finance.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const upload = require('../../shared/middlewares/upload.middleware');
const { createTransactionSchema, updateTransactionSchema, listTransactionsSchema, transactionIdSchema } = require('./finance.validation');

/**
 * @swagger
 * tags:
 *   name: Finance
 *   description: إدارة المعاملات المالية
 */

/**
 * @swagger
 * /finance:
 *   get:
 *     tags: [Finance]
 *     summary: قائمة المعاملات المالية
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [transfer, expense, custody] }
 *       - in: query
 *         name: dateFrom
 *         schema: { type: string, format: date-time }
 *       - in: query
 *         name: dateTo
 *         schema: { type: string, format: date-time }
 *     responses:
 *       200:
 *         description: قائمة المعاملات
 *   post:
 *     tags: [Finance]
 *     summary: إنشاء معاملة مالية جديدة
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [type, amount, transactionDate]
 *             properties:
 *               type: { type: string, enum: [transfer, expense, custody] }
 *               amount: { type: number }
 *               transactionDate: { type: string, format: date-time }
 *               category: { type: string }
 *               sourceOrDestination: { type: string }
 *               notes: { type: string }
 *               attachment: { type: string, format: binary }
 *     responses:
 *       201:
 *         description: تم إنشاء المعاملة
 *
 * /finance/summary:
 *   get:
 *     tags: [Finance]
 *     summary: ملخص المالية (إجمالي التحويلات والمصروفات والعهد)
 *     responses:
 *       200:
 *         description: ملخص البيانات المالية
 *
 * /finance/{id}:
 *   get:
 *     tags: [Finance]
 *     summary: تفاصيل معاملة مالية
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: تفاصيل المعاملة
 *   put:
 *     tags: [Finance]
 *     summary: تحديث معاملة مالية
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               type: { type: string, enum: [transfer, expense, custody] }
 *               amount: { type: number }
 *               transactionDate: { type: string, format: date-time }
 *               category: { type: string }
 *               sourceOrDestination: { type: string }
 *               notes: { type: string }
 *               attachment: { type: string, format: binary }
 *     responses:
 *       200:
 *         description: تم تحديث المعاملة
 *   delete:
 *     tags: [Finance]
 *     summary: حذف (حذف ناعم) معاملة مالية
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: تم حذف المعاملة
 */

router.get('/summary', authenticate, FinanceController.summary);
router.get('/', authenticate, validate(listTransactionsSchema), FinanceController.list);
router.post('/', authenticate, upload.single('attachment'), validate(createTransactionSchema), FinanceController.create);
router.get('/:id', authenticate, validate(transactionIdSchema), FinanceController.getById);
router.put('/:id', authenticate, upload.single('attachment'), validate(updateTransactionSchema), FinanceController.update);
router.delete('/:id', authenticate, validate(transactionIdSchema), FinanceController.remove);

module.exports = router;

