const express = require('express');
const router = express.Router();
const RolesController = require('./roles.controller');
const { authenticate, authorize } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const { createRoleSchema, updateRoleSchema, roleIdSchema } = require('./roles.validation');

/**
 * @swagger
 * tags:
 *   name: Roles
 *   description: Roles & permissions management
 */
/**
 * @swagger
 * /roles:
 *   get:
 *     tags: [Roles]
 *     summary: قائمة الأدوار
 *   post:
 *     tags: [Roles]
 *     summary: إنشاء دور جديد
 * /roles/permissions:
 *   get:
 *     tags: [Roles]
 *     summary: جميع الصلاحيات المتاحة في النظام
 * /roles/{id}:
 *   get:
 *     tags: [Roles]
 *     summary: تفاصيل دور مع الصلاحيات المرتبطة به
 *   put:
 *     tags: [Roles]
 *     summary: تحديث دور وصلاحياته
 *   delete:
 *     tags: [Roles]
 *     summary: حذف دور (إن لم يكن مربوطاً بمستخدمين)
 */

router.get('/permissions', authenticate, authorize('super_admin', 'admin'), RolesController.listPermissions);
router.get('/', authenticate, authorize('super_admin', 'admin'), RolesController.list);
router.post('/', authenticate, authorize('super_admin'), validate(createRoleSchema), RolesController.create);
router.get('/:id', authenticate, authorize('super_admin', 'admin'), validate(roleIdSchema), RolesController.getById);
router.put('/:id', authenticate, authorize('super_admin'), validate(updateRoleSchema), RolesController.update);
router.delete('/:id', authenticate, authorize('super_admin'), validate(roleIdSchema), RolesController.remove);

module.exports = router;

