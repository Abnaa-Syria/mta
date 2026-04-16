const express = require('express');
const router = express.Router();
const VehiclesController = require('./vehicles.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const validate = require('../../shared/middlewares/validate.middleware');
const upload = require('../../shared/middlewares/upload.middleware');
const { createVehicleSchema, updateVehicleSchema, listVehiclesSchema, vehicleIdSchema } = require('./vehicles.validation');

/**
 * @swagger
 * tags:
 *   name: Vehicles
 *   description: إدارة المركبات
 *
 * /vehicles:
 *   get:
 *     tags: [Vehicles]
 *     summary: قائمة المركبات
 *   post:
 *     tags: [Vehicles]
 *     summary: إنشاء مركبة جديدة
 * /vehicles/expiry-alerts:
 *   get:
 *     tags: [Vehicles]
 *     summary: تنبيهات قرب انتهاء الاستمارة أو التأمين أو الفحص الدوري
 * /vehicles/{id}:
 *   get:
 *     tags: [Vehicles]
 *     summary: تفاصيل مركبة
 *   put:
 *     tags: [Vehicles]
 *     summary: تحديث بيانات مركبة
 *   delete:
 *     tags: [Vehicles]
 *     summary: حذف (حذف ناعم) مركبة
 */

router.get('/expiry-alerts', authenticate, VehiclesController.expiryAlerts);
router.get('/', authenticate, validate(listVehiclesSchema), VehiclesController.list);
router.post('/', authenticate, upload.single('vehicleImage'), validate(createVehicleSchema), VehiclesController.create);
router.get('/:id', authenticate, validate(vehicleIdSchema), VehiclesController.getById);
router.put('/:id', authenticate, upload.single('vehicleImage'), validate(updateVehicleSchema), VehiclesController.update);
router.delete('/:id', authenticate, validate(vehicleIdSchema), VehiclesController.remove);

module.exports = router;

