const DashboardService = require('./dashboard.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class DashboardController {
  static getSummary = asyncHandler(async (req, res) => {
    const summary = await DashboardService.getSummary();
    return ApiResponse.success(res, { data: summary, message: 'تم جلب ملخص لوحة التحكم بنجاح' });
  });
}

module.exports = DashboardController;

