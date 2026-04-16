const AuditLogsService = require('./audit-logs.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class AuditLogsController {
  static list = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, userId, module, action, dateFrom, dateTo, sortOrder } = req.query;
    const { logs, total } = await AuditLogsService.list({
      page: parseInt(page),
      limit: parseInt(limit),
      userId,
      module,
      action,
      dateFrom,
      dateTo,
      sortOrder,
    });
    return ApiResponse.paginated(res, { data: logs, page, limit: parseInt(limit), total });
  });
}

module.exports = AuditLogsController;

