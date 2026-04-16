const express = require('express');
const router = express.Router();
const UsersController = require('./users.controller');
const { authenticate, authorize } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const { createUserSchema, updateUserSchema, listUsersSchema, userIdSchema } = require('./users.validation');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management
 */

/**
 * @swagger
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: قائمة المستخدمين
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
 *         name: status
 *         schema: { type: string, enum: [active, inactive, suspended] }
 *       - in: query
 *         name: roleId
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Users list
 */
router.get('/', authenticate, authorize('super_admin', 'admin'), validate(listUsersSchema), UsersController.list);

/**
 * @swagger
 * /users:
 *   post:
 *     tags: [Users]
 *     summary: إنشاء مستخدم جديد
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fullName, email, password, roleId]
 *             properties:
 *               fullName: { type: string }
 *               email: { type: string }
 *               phone: { type: string }
 *               password: { type: string }
 *               roleId: { type: integer }
 *               status: { type: string }
 *     responses:
 *       201:
 *         description: User created
 */
router.post('/', authenticate, authorize('super_admin', 'admin'), validate(createUserSchema), UsersController.create);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: تفاصيل المستخدم
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: User details
 */
router.get('/:id', authenticate, authorize('super_admin', 'admin'), validate(userIdSchema), UsersController.getById);

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     tags: [Users]
 *     summary: تحديث المستخدم
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: User updated
 */
router.put('/:id', authenticate, authorize('super_admin', 'admin'), validate(updateUserSchema), UsersController.update);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: حذف المستخدم
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: User deleted
 */
router.delete('/:id', authenticate, authorize('super_admin'), validate(userIdSchema), UsersController.remove);

/**
 * @swagger
 * /users/{id}/status:
 *   patch:
 *     tags: [Users]
 *     summary: تغيير حالة المستخدم
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [active, inactive, suspended] }
 *     responses:
 *       200:
 *         description: Status changed
 */
router.patch('/:id/status', authenticate, authorize('super_admin', 'admin'), UsersController.toggleStatus);

module.exports = router;

