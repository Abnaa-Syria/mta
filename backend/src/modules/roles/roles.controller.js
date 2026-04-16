const RolesService = require('./roles.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class RolesController {
  static create = asyncHandler(async (req, res) => {
    const role = await RolesService.create(req.body);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'roles', recordId: role.id, ipAddress: req.ip });
    return ApiResponse.created(res, { data: role, message: 'تم إنشاء الدور بنجاح' });
  });

  static list = asyncHandler(async (req, res) => {
    const roles = await RolesService.list();
    return ApiResponse.success(res, { data: roles });
  });

  static getById = asyncHandler(async (req, res) => {
    const role = await RolesService.getById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: role });
  });

  static update = asyncHandler(async (req, res) => {
    const role = await RolesService.update(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'roles', recordId: role.id, details: req.body, ipAddress: req.ip });
    return ApiResponse.success(res, { data: role, message: 'تم تحديث الدور بنجاح' });
  });

  static remove = asyncHandler(async (req, res) => {
    await RolesService.remove(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'roles', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف الدور بنجاح' });
  });

  static listPermissions = asyncHandler(async (req, res) => {
    const permissions = await RolesService.listPermissions();
    return ApiResponse.success(res, { data: permissions });
  });
}

module.exports = RolesController;

