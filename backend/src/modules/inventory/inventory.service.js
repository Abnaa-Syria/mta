const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class InventoryService {
  // ========= CATEGORIES =========
  static async createCategory(data) {
    return prisma.inventoryCategory.create({ data });
  }

  static async listCategories() {
    return prisma.inventoryCategory.findMany({
      where: { deletedAt: null },
      include: { _count: { select: { items: true } } },
      orderBy: { name: 'asc' },
    });
  }

  static async getCategoryById(id) {
    const cat = await prisma.inventoryCategory.findFirst({
      where: { id, deletedAt: null },
      include: { items: { where: { deletedAt: null } } },
    });
    if (!cat) throw AppError.notFound('التصنيف غير موجود');
    return cat;
  }

  static async updateCategory(id, data) {
    const cat = await prisma.inventoryCategory.findFirst({ where: { id, deletedAt: null } });
    if (!cat) throw AppError.notFound('التصنيف غير موجود');
    return prisma.inventoryCategory.update({ where: { id }, data });
  }

  static async deleteCategory(id) {
    const cat = await prisma.inventoryCategory.findFirst({
      where: { id, deletedAt: null },
      include: { _count: { select: { items: { where: { deletedAt: null } } } } },
    });
    if (!cat) throw AppError.notFound('التصنيف غير موجود');
    if (cat._count.items > 0) throw AppError.badRequest('لا يمكن حذف تصنيف يحتوي على أصناف');
    await prisma.inventoryCategory.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  // ========= ITEMS =========
  static async createItem(data) {
    const cat = await prisma.inventoryCategory.findFirst({ where: { id: data.categoryId, deletedAt: null } });
    if (!cat) throw AppError.badRequest('التصنيف غير موجود');
    return prisma.inventoryItem.create({
      data,
      include: { category: true },
    });
  }

  static async listItems({ page, limit, search, categoryId, status, lowStock, sortBy, sortOrder }) {
    const where = { deletedAt: null };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { notes: { contains: search } },
      ];
    }
    if (categoryId) where.categoryId = parseInt(categoryId);
    if (status) where.status = status;
    if (lowStock) {
      where.AND = [
        { minStock: { not: null } },
        { quantity: { lte: prisma.raw('minStock') } },
      ];
      // Simpler approach: get all with minStock and filter
    }

    const [items, total] = await Promise.all([
      prisma.inventoryItem.findMany({
        where,
        include: { category: true },
        orderBy: { [sortBy || 'createdAt']: sortOrder || 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.inventoryItem.count({ where }),
    ]);

    // Post-filter low stock if needed
    const filtered = lowStock
      ? items.filter((item) => item.minStock && item.quantity <= item.minStock)
      : items;

    return { items: filtered, total: lowStock ? filtered.length : total };
  }

  static async getItemById(id) {
    const item = await prisma.inventoryItem.findFirst({
      where: { id, deletedAt: null },
      include: { category: true },
    });
    if (!item) throw AppError.notFound('الصنف غير موجود');
    return item;
  }

  static async updateItem(id, data) {
    const item = await prisma.inventoryItem.findFirst({ where: { id, deletedAt: null } });
    if (!item) throw AppError.notFound('الصنف غير موجود');
    if (data.categoryId) {
      const cat = await prisma.inventoryCategory.findFirst({ where: { id: data.categoryId, deletedAt: null } });
      if (!cat) throw AppError.badRequest('التصنيف غير موجود');
    }
    return prisma.inventoryItem.update({ where: { id }, data, include: { category: true } });
  }

  static async deleteItem(id) {
    const item = await prisma.inventoryItem.findFirst({ where: { id, deletedAt: null } });
    if (!item) throw AppError.notFound('الصنف غير موجود');
    await prisma.inventoryItem.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  static async getSummary() {
    const [totalItems, totalCategories, lowStockItems] = await Promise.all([
      prisma.inventoryItem.count({ where: { deletedAt: null } }),
      prisma.inventoryCategory.count({ where: { deletedAt: null } }),
      prisma.inventoryItem.findMany({
        where: { deletedAt: null, minStock: { not: null } },
        select: { id: true, name: true, quantity: true, minStock: true },
      }),
    ]);

    const lowStock = lowStockItems.filter((i) => i.quantity <= i.minStock);

    return { totalItems, totalCategories, lowStockCount: lowStock.length, lowStockItems: lowStock };
  }
}

module.exports = InventoryService;

