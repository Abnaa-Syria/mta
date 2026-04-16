const EmployeesService = require('./employees.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class EmployeesController {
  static create = asyncHandler(async (req, res) => {
    const emp = await EmployeesService.create(req.body);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'employees', recordId: emp.id, ipAddress: req.ip });
    return ApiResponse.created(res, { data: emp, message: 'تم إنشاء الموظف بنجاح' });
  });

  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, ...filters } = req.query;
    const { employees, total } = await EmployeesService.list({ page: parseInt(page), limit: parseInt(limit), ...filters });
    return ApiResponse.paginated(res, { data: employees, page, limit: parseInt(limit), total });
  });

  static getById = asyncHandler(async (req, res) => {
    const emp = await EmployeesService.getById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: emp });
  });

  static update = asyncHandler(async (req, res) => {
    const emp = await EmployeesService.update(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'employees', recordId: emp.id, details: req.body, ipAddress: req.ip });
    return ApiResponse.success(res, { data: emp, message: 'تم تحديث الموظف بنجاح' });
  });

  static remove = asyncHandler(async (req, res) => {
    await EmployeesService.softDelete(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'employees', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف الموظف بنجاح' });
  });

  static expiryAlerts = asyncHandler(async (req, res) => {
    const days = parseInt(req.query.days) || 30;
    const alerts = await EmployeesService.getExpiryAlerts(days);
    return ApiResponse.success(res, { data: alerts });
  });
}

module.exports = EmployeesController;

