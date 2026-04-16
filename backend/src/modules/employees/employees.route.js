const express = require('express');
const router = express.Router();
const EmployeesController = require('./employees.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const upload = require('../../shared/middlewares/upload.middleware');
const { createEmployeeSchema, updateEmployeeSchema, listEmployeesSchema, employeeIdSchema } = require('./employees.validation');

/**
 * @swagger
 * tags:
 *   name: Employees
 *   description: إدارة الموظفين
 *
 * /employees:
 *   get:
 *     tags: [Employees]
 *     summary: قائمة الموظفين
 *   post:
 *     tags: [Employees]
 *     summary: إنشاء موظف جديد
 * /employees/expiry-alerts:
 *   get:
 *     tags: [Employees]
 *     summary: تنبيهات قرب انتهاء الإقامة أو التأمين الطبي
 * /employees/{id}:
 *   get:
 *     tags: [Employees]
 *     summary: تفاصيل موظف
 *   put:
 *     tags: [Employees]
 *     summary: تحديث بيانات موظف
 *   delete:
 *     tags: [Employees]
 *     summary: حذف (حذف ناعم) موظف
 */

router.get('/expiry-alerts', authenticate, EmployeesController.expiryAlerts);
router.get('/', authenticate, validate(listEmployeesSchema), EmployeesController.list);
router.post('/', authenticate, upload.single('photo'), validate(createEmployeeSchema), EmployeesController.create);
router.get('/:id', authenticate, validate(employeeIdSchema), EmployeesController.getById);
router.put('/:id', authenticate, upload.single('photo'), validate(updateEmployeeSchema), EmployeesController.update);
router.delete('/:id', authenticate, validate(employeeIdSchema), EmployeesController.remove);

module.exports = router;

