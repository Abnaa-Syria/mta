const prisma = require('../../config/prisma');
const AppError = require('../../shared/utils/AppError');

class FinanceService {
  static async create(data, userId) {
    return prisma.financialTransaction.create({
      data: { ...data, createdById: userId },
      include: { createdBy: { select: { id: true, fullName: true } } },
    });
  }

  static async list({ page, limit, search, type, dateFrom, dateTo, category, sortBy, sortOrder }) {
    const where = { deletedAt: null };

    if (search) {
      where.OR = [
        { category: { contains: search } },
        { sourceOrDestination: { contains: search } },
        { notes: { contains: search } },
      ];
    }
    if (type) where.type = type;
    if (category) where.category = { contains: category };
    if (dateFrom || dateTo) {
      where.transactionDate = {};
      if (dateFrom) where.transactionDate.gte = new Date(dateFrom);
      if (dateTo) where.transactionDate.lte = new Date(dateTo);
    }

    const [transactions, total] = await Promise.all([
      prisma.financialTransaction.findMany({
        where,
        include: { createdBy: { select: { id: true, fullName: true } } },
        orderBy: { [sortBy || 'transactionDate']: sortOrder || 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.financialTransaction.count({ where }),
    ]);

    return { transactions, total };
  }

  static async getById(id) {
    const txn = await prisma.financialTransaction.findFirst({
      where: { id, deletedAt: null },
      include: { createdBy: { select: { id: true, fullName: true } } },
    });
    if (!txn) throw AppError.notFound('المعاملة غير موجودة');
    return txn;
  }

  static async update(id, data) {
    const txn = await prisma.financialTransaction.findFirst({ where: { id, deletedAt: null } });
    if (!txn) throw AppError.notFound('المعاملة غير موجودة');
    return prisma.financialTransaction.update({
      where: { id },
      data,
      include: { createdBy: { select: { id: true, fullName: true } } },
    });
  }

  static async softDelete(id) {
    const txn = await prisma.financialTransaction.findFirst({ where: { id, deletedAt: null } });
    if (!txn) throw AppError.notFound('المعاملة غير موجودة');
    await prisma.financialTransaction.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  static async getSummary() {
    const where = { deletedAt: null };

    const [transfers, expenses, custody] = await Promise.all([
      prisma.financialTransaction.aggregate({
        where: { ...where, type: 'transfer' },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.financialTransaction.aggregate({
        where: { ...where, type: 'expense' },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.financialTransaction.aggregate({
        where: { ...where, type: 'custody' },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    const totalTransfers = Number(transfers._sum.amount || 0);
    const totalExpenses = Number(expenses._sum.amount || 0);
    const totalCustody = Number(custody._sum.amount || 0);
    const remaining = totalTransfers - totalExpenses;

    return {
      totalTransfers,
      totalExpenses,
      totalCustody,
      remaining,
      transfersCount: transfers._count,
      expensesCount: expenses._count,
      custodyCount: custody._count,
    };
  }
}

module.exports = FinanceService;

