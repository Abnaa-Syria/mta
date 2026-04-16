const express = require('express');
const router = express.Router();
const AppointmentsController = require('./appointments.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const { createAppointmentSchema, updateAppointmentSchema, listAppointmentsSchema, appointmentIdSchema } = require('./appointments.validation');

/**
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Appointments management
 */
/**
 * @swagger
 * /appointments:
 *   get:
 *     tags: [Appointments]
 *     summary: قائمة المواعيد
 *   post:
 *     tags: [Appointments]
 *     summary: إنشاء موعد جديد
 * /appointments/summary:
 *   get:
 *     tags: [Appointments]
 *     summary: ملخص المواعيد (اليوم، القادمة، المكتملة، الملغاة)
 * /appointments/today:
 *   get:
 *     tags: [Appointments]
 *     summary: مواعيد اليوم
 * /appointments/upcoming:
 *   get:
 *     tags: [Appointments]
 *     summary: المواعيد القادمة
 * /appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     summary: تفاصيل موعد
 *   put:
 *     tags: [Appointments]
 *     summary: تحديث موعد
 *   delete:
 *     tags: [Appointments]
 *     summary: حذف (حذف ناعم) موعد
 */

router.get('/summary', authenticate, AppointmentsController.summary);
router.get('/today', authenticate, AppointmentsController.today);
router.get('/upcoming', authenticate, AppointmentsController.upcoming);
router.get('/', authenticate, validate(listAppointmentsSchema), AppointmentsController.list);
router.post('/', authenticate, validate(createAppointmentSchema), AppointmentsController.create);
router.get('/:id', authenticate, validate(appointmentIdSchema), AppointmentsController.getById);
router.put('/:id', authenticate, validate(updateAppointmentSchema), AppointmentsController.update);
router.delete('/:id', authenticate, validate(appointmentIdSchema), AppointmentsController.remove);

module.exports = router;

