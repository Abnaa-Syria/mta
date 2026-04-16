const TasksService = require('./tasks.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class TasksController {
  static create = asyncHandler(async (req, res) => {
    const task = await TasksService.create(req.body, req.user.id);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'tasks', recordId: task.id, ipAddress: req.ip });
    return ApiResponse.created(res, { data: task, message: 'تم إنشاء المهمة بنجاح' });
  });

  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, ...filters } = req.query;
    const { tasks, total } = await TasksService.list({ page: parseInt(page), limit: parseInt(limit), ...filters });
    return ApiResponse.paginated(res, { data: tasks, page, limit: parseInt(limit), total });
  });

  static getById = asyncHandler(async (req, res) => {
    const task = await TasksService.getById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: task });
  });

  static update = asyncHandler(async (req, res) => {
    const task = await TasksService.update(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'tasks', recordId: task.id, details: req.body, ipAddress: req.ip });
    return ApiResponse.success(res, { data: task, message: 'تم تحديث المهمة بنجاح' });
  });

  static changeStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const task = await TasksService.updateStatus(parseInt(req.params.id), status);
    await AuditService.log({
      userId: req.user.id,
      action: 'status_change',
      module: 'tasks',
      recordId: task.id,
      details: { status },
      ipAddress: req.ip,
    });
    return ApiResponse.success(res, { data: task, message: 'تم تحديث حالة المهمة بنجاح' });
  });

  static remove = asyncHandler(async (req, res) => {
    await TasksService.softDelete(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'tasks', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف المهمة بنجاح' });
  });

  static summary = asyncHandler(async (req, res) => {
    const summary = await TasksService.getSummary();
    return ApiResponse.success(res, { data: summary });
  });
}

module.exports = TasksController;

