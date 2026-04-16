const UsersService = require('./users.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class UsersController {
  static create = asyncHandler(async (req, res) => {
    const user = await UsersService.create(req.body);
    await AuditService.log({
      userId: req.user.id,
      action: 'create',
      module: 'users',
      recordId: user.id,
      ipAddress: req.ip,
    });
    return ApiResponse.created(res, { data: user, message: 'تم إنشاء المستخدم بنجاح' });
  });

  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, search, status, roleId, sortBy, sortOrder } = req.query;
    const { users, total } = await UsersService.list({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      status,
      roleId,
      sortBy,
      sortOrder,
    });
    return ApiResponse.paginated(res, { data: users, page, limit: parseInt(limit), total });
  });

  static getById = asyncHandler(async (req, res) => {
    const user = await UsersService.getById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: user });
  });

  static update = asyncHandler(async (req, res) => {
    const user = await UsersService.update(parseInt(req.params.id), req.body);
    await AuditService.log({
      userId: req.user.id,
      action: 'update',
      module: 'users',
      recordId: user.id,
      details: req.body,
      ipAddress: req.ip,
    });
    return ApiResponse.success(res, { data: user, message: 'تم تحديث المستخدم بنجاح' });
  });

  static remove = asyncHandler(async (req, res) => {
    await UsersService.softDelete(parseInt(req.params.id));
    await AuditService.log({
      userId: req.user.id,
      action: 'delete',
      module: 'users',
      recordId: req.params.id,
      ipAddress: req.ip,
    });
    return ApiResponse.success(res, { message: 'تم حذف المستخدم بنجاح' });
  });

  static toggleStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const user = await UsersService.toggleStatus(parseInt(req.params.id), status);
    await AuditService.log({
      userId: req.user.id,
      action: 'status_change',
      module: 'users',
      recordId: req.params.id,
      details: { status },
      ipAddress: req.ip,
    });
    return ApiResponse.success(res, { data: user, message: 'تم تغيير حالة المستخدم بنجاح' });
  });
}

module.exports = UsersController;

