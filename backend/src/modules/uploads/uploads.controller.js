const ApiResponse = require('../../shared/utils/response');
const AppError = require('../../shared/utils/AppError');
const asyncHandler = require('../../shared/utils/asyncHandler');
const path = require('path');
const fs = require('fs');
const config = require('../../config');

class UploadsController {
  static upload = asyncHandler(async (req, res) => {
    if (!req.file) throw AppError.badRequest('يجب إرفاق ملف');
    return ApiResponse.created(res, {
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: `/uploads/${req.file.filename}`,
      },
      message: 'تم رفع الملف بنجاح',
    });
  });

  static remove = asyncHandler(async (req, res) => {
    const { filename } = req.params;
    const filePath = path.join(config.upload.dir, filename);

    if (!fs.existsSync(filePath)) {
      throw AppError.notFound('الملف غير موجود');
    }

    fs.unlinkSync(filePath);
    return ApiResponse.success(res, { message: 'تم حذف الملف بنجاح' });
  });
}

module.exports = UploadsController;

