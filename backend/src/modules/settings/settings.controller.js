const SettingsService = require('./settings.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class SettingsController {
  static getAll = asyncHandler(async (req, res) => {
    const settings = await SettingsService.getAll();
    return ApiResponse.success(res, { data: settings });
  });

  static getByKey = asyncHandler(async (req, res) => {
    const setting = await SettingsService.getByKey(req.params.key);
    return ApiResponse.success(res, { data: setting });
  });

  static update = asyncHandler(async (req, res) => {
    const { value } = req.body;
    const setting = await SettingsService.update(req.params.key, value);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'settings', details: { key: req.params.key, value }, ipAddress: req.ip });
    return ApiResponse.success(res, { data: setting, message: 'تم تحديث الإعداد بنجاح' });
  });

  static updateBulk = asyncHandler(async (req, res) => {
    const { settings } = req.body;
    const results = await SettingsService.updateBulk(settings);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'settings', details: { count: settings.length }, ipAddress: req.ip });
    return ApiResponse.success(res, { data: results, message: 'تم تحديث الإعدادات بنجاح' });
  });
}

module.exports = SettingsController;

