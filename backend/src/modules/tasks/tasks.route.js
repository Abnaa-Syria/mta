const express = require('express');
const router = express.Router();
const TasksController = require('./tasks.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const { createTaskSchema, updateTaskSchema, listTasksSchema, taskIdSchema, changeStatusSchema } = require('./tasks.validation');

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task management
 */
/**
 * @swagger
 * /tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: قائمة المهام
 *   post:
 *     tags: [Tasks]
 *     summary: إنشاء مهمة جديدة
 * /tasks/summary:
 *   get:
 *     tags: [Tasks]
 *     summary: ملخص المهام حسب الحالة
 * /tasks/{id}:
 *   get:
 *     tags: [Tasks]
 *     summary: تفاصيل مهمة
 *   put:
 *     tags: [Tasks]
 *     summary: تحديث مهمة
 *   delete:
 *     tags: [Tasks]
 *     summary: حذف (حذف ناعم) مهمة
 * /tasks/{id}/status:
 *   patch:
 *     tags: [Tasks]
 *     summary: تغيير حالة المهمة
 */

router.get('/summary', authenticate, TasksController.summary);
router.get('/', authenticate, validate(listTasksSchema), TasksController.list);
router.post('/', authenticate, validate(createTaskSchema), TasksController.create);
router.get('/:id', authenticate, validate(taskIdSchema), TasksController.getById);
router.put('/:id', authenticate, validate(updateTaskSchema), TasksController.update);
router.patch('/:id/status', authenticate, validate(changeStatusSchema), TasksController.changeStatus);
router.delete('/:id', authenticate, validate(taskIdSchema), TasksController.remove);

module.exports = router;

