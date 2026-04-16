const AppointmentsService = require('./appointments.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class AppointmentsController {
  static create = asyncHandler(async (req, res) => {
    const appt = await AppointmentsService.create(req.body, req.user.id);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'appointments', recordId: appt.id, ipAddress: req.ip });
    return ApiResponse.created(res, { data: appt, message: 'تم إنشاء الموعد بنجاح' });
  });

  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, ...filters } = req.query;
    const { appointments, total } = await AppointmentsService.list({ page: parseInt(page), limit: parseInt(limit), ...filters });
    return ApiResponse.paginated(res, { data: appointments, page, limit: parseInt(limit), total });
  });

  static getById = asyncHandler(async (req, res) => {
    const appt = await AppointmentsService.getById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: appt });
  });

  static update = asyncHandler(async (req, res) => {
    const appt = await AppointmentsService.update(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'appointments', recordId: appt.id, details: req.body, ipAddress: req.ip });
    return ApiResponse.success(res, { data: appt, message: 'تم تحديث الموعد بنجاح' });
  });

  static remove = asyncHandler(async (req, res) => {
    await AppointmentsService.softDelete(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'appointments', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف الموعد بنجاح' });
  });

  static today = asyncHandler(async (req, res) => {
    const appointments = await AppointmentsService.getTodayAppointments();
    return ApiResponse.success(res, { data: appointments });
  });

  static upcoming = asyncHandler(async (req, res) => {
    const appointments = await AppointmentsService.getUpcoming();
    return ApiResponse.success(res, { data: appointments });
  });

  static summary = asyncHandler(async (req, res) => {
    const summary = await AppointmentsService.getSummary();
    return ApiResponse.success(res, { data: summary });
  });
}

module.exports = AppointmentsController;

