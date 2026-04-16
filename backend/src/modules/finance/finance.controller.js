const FinanceService = require('./finance.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class FinanceController {
  static create = asyncHandler(async (req, res) => {
    if (req.file) req.body.attachment = req.file.filename;
    const txn = await FinanceService.create(req.body, req.user.id);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'finance', recordId: txn.id, details: { type: txn.type, amount: txn.amount }, ipAddress: req.ip });
    return ApiResponse.created(res, { data: txn, message: 'تم إنشاء المعاملة بنجاح' });
  });

  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, ...filters } = req.query;
    const { transactions, total } = await FinanceService.list({ page: parseInt(page), limit: parseInt(limit), ...filters });
    return ApiResponse.paginated(res, { data: transactions, page, limit: parseInt(limit), total });
  });

  static getById = asyncHandler(async (req, res) => {
    const txn = await FinanceService.getById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: txn });
  });

  static update = asyncHandler(async (req, res) => {
    if (req.file) req.body.attachment = req.file.filename;
    const txn = await FinanceService.update(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'finance', recordId: txn.id, details: req.body, ipAddress: req.ip });
    return ApiResponse.success(res, { data: txn, message: 'تم تحديث المعاملة بنجاح' });
  });

  static remove = asyncHandler(async (req, res) => {
    await FinanceService.softDelete(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'finance', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف المعاملة بنجاح' });
  });

  static summary = asyncHandler(async (req, res) => {
    const summary = await FinanceService.getSummary();
    return ApiResponse.success(res, { data: summary });
  });
}

module.exports = FinanceController;

