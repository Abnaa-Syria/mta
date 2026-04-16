const express = require('express');
const router = express.Router();
const UploadsController = require('./uploads.controller');
const { authenticate } = require('../../shared/middlewares/auth.middleware');
const upload = require('../../shared/middlewares/upload.middleware');

/**
 * @swagger
 * tags:
 *   name: Uploads
 *   description: رفع الملفات العامة (صور، مرفقات)
 *
 * /uploads:
 *   post:
 *     tags: [Uploads]
 *     summary: رفع ملف عام
 * /uploads/{filename}:
 *   delete:
 *     tags: [Uploads]
 *     summary: حذف ملف من الخادم
 */

router.post('/', authenticate, upload.single('file'), UploadsController.upload);
router.delete('/:filename', authenticate, UploadsController.remove);

module.exports = router;

