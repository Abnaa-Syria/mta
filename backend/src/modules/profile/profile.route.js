const express = require('express');
const router = express.Router();
const ProfileController = require('./profile.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const upload = require('../../shared/middlewares/upload.middleware');

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: الملف الشخصي للمستخدم الحالي
 *
 * /profile:
 *   get:
 *     tags: [Profile]
 *     summary: جلب بيانات الملف الشخصي
 *   put:
 *     tags: [Profile]
 *     summary: تحديث الملف الشخصي (الاسم، الجوال، الصورة)
 * /profile/change-password:
 *   post:
 *     tags: [Profile]
 *     summary: تغيير كلمة المرور للمستخدم الحالي
 */

router.get('/', authenticate, ProfileController.getProfile);
router.put('/', authenticate, upload.single('avatar'), ProfileController.updateProfile);
router.post('/change-password', authenticate, ProfileController.changePassword);

module.exports = router;

