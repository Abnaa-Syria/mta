const InventoryService = require('./inventory.service');
const AuditService = require('../../shared/services/audit.service');
const ApiResponse = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

class InventoryController {
  // Categories
  static createCategory = asyncHandler(async (req, res) => {
    const cat = await InventoryService.createCategory(req.body);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'inventory_categories', recordId: cat.id, ipAddress: req.ip });
    return ApiResponse.created(res, { data: cat, message: 'تم إنشاء التصنيف بنجاح' });
  });

  static listCategories = asyncHandler(async (req, res) => {
    const categories = await InventoryService.listCategories();
    return ApiResponse.success(res, { data: categories });
  });

  static getCategoryById = asyncHandler(async (req, res) => {
    const cat = await InventoryService.getCategoryById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: cat });
  });

  static updateCategory = asyncHandler(async (req, res) => {
    const cat = await InventoryService.updateCategory(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'inventory_categories', recordId: cat.id, ipAddress: req.ip });
    return ApiResponse.success(res, { data: cat, message: 'تم تحديث التصنيف بنجاح' });
  });

  static deleteCategory = asyncHandler(async (req, res) => {
    await InventoryService.deleteCategory(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'inventory_categories', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف التصنيف بنجاح' });
  });

  // Items
  static createItem = asyncHandler(async (req, res) => {
    const item = await InventoryService.createItem(req.body);
    await AuditService.log({ userId: req.user.id, action: 'create', module: 'inventory_items', recordId: item.id, ipAddress: req.ip });
    return ApiResponse.created(res, { data: item, message: 'تم إنشاء الصنف بنجاح' });
  });

  static listItems = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, ...filters } = req.query;
    const { items, total } = await InventoryService.listItems({ page: parseInt(page), limit: parseInt(limit), ...filters });
    return ApiResponse.paginated(res, { data: items, page, limit: parseInt(limit), total });
  });

  static getItemById = asyncHandler(async (req, res) => {
    const item = await InventoryService.getItemById(parseInt(req.params.id));
    return ApiResponse.success(res, { data: item });
  });

  static updateItem = asyncHandler(async (req, res) => {
    const item = await InventoryService.updateItem(parseInt(req.params.id), req.body);
    await AuditService.log({ userId: req.user.id, action: 'update', module: 'inventory_items', recordId: item.id, ipAddress: req.ip });
    return ApiResponse.success(res, { data: item, message: 'تم تحديث الصنف بنجاح' });
  });

  static deleteItem = asyncHandler(async (req, res) => {
    await InventoryService.deleteItem(parseInt(req.params.id));
    await AuditService.log({ userId: req.user.id, action: 'delete', module: 'inventory_items', recordId: req.params.id, ipAddress: req.ip });
    return ApiResponse.success(res, { message: 'تم حذف الصنف بنجاح' });
  });

  static summary = asyncHandler(async (req, res) => {
    const summary = await InventoryService.getSummary();
    return ApiResponse.success(res, { data: summary });
  });
}

module.exports = InventoryController;

