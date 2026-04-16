const VehiclesService = require('./vehicles.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class VehiclesController {
  static create = asyncHandler(async (req, res) => {
    if (req.file) req.body.vehicleImage = req.file.filename;
    const vehicle = await VehiclesService.create(req.body);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'vehicles', recordId: vehicle.id, ipAddress: req.ip });
    return ApiResponse.created(res, { data: vehicle, message: 'تم إنشاء المركبة بنجاح' });
  });

  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, ...filters } = req.query;
    const { vehicles, total } = await VehiclesService.list({ page: parseInt(page), limit: parseInt(limit), ...filters });
    return ApiResponse.paginated(res, { data: vehicles, page, limit: parseInt(limit), total });
  });

  static getById = asyncHandler(async (req, res) => {
    const vehicle = await VehiclesService.getById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: vehicle });
  });

  static update = asyncHandler(async (req, res) => {
    if (req.file) req.body.vehicleImage = req.file.filename;
    const vehicle = await VehiclesService.update(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'vehicles', recordId: vehicle.id, details: req.body, ipAddress: req.ip });
    return ApiResponse.success(res, { data: vehicle, message: 'تم تحديث المركبة بنجاح' });
  });

  static remove = asyncHandler(async (req, res) => {
    await VehiclesService.softDelete(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'vehicles', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف المركبة بنجاح' });
  });

  static expiryAlerts = asyncHandler(async (req, res) => {
    const days = parseInt(req.query.days) || 30;
    const alerts = await VehiclesService.getExpiryAlerts(days);
    return ApiResponse.success(res, { data: alerts });
  });
}

module.exports = VehiclesController;

