const prisma = require('../../config/prisma');
const { getStartOfDay, getEndOfDay } = require('../../shared/helpers/date.helper');

class DashboardService {
  static async getSummary() {
    const now = new Date();
    const todayStart = getStartOfDay();
    const todayEnd = getEndOfDay();
    const alertDate = new Date();
    alertDate.setDate(alertDate.getDate() + 30);

    const [
      // Tasks
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,

      // Appointments
      totalAppointments,
      todayAppointments,
      upcomingAppointments,

      // Finance
      transfersAgg,
      expensesAgg,
      custodyAgg,

      // Employees
      totalEmployees,
      iqamaExpiring,
      insuranceExpiring,

      // Vehicles
      totalVehicles,
      regExpiring,
      vInsExpiring,
      inspExpiring,

      // Inventory
      totalItems,
      totalCategories,

      // Recent activity
      recentLogs,

      // Users
      totalUsers,
    ] = await Promise.all([
      // Tasks
      prisma.task.count({ where: { deletedAt: null } }),
      prisma.task.count({ where: { status: 'pending', deletedAt: null } }),
      prisma.task.count({ where: { status: 'in_progress', deletedAt: null } }),
      prisma.task.count({ where: { status: 'completed', deletedAt: null } }),

      // Appointments
      prisma.appointment.count({ where: { deletedAt: null } }),
      prisma.appointment.count({ where: { appointmentDate: { gte: todayStart, lte: todayEnd }, deletedAt: null } }),
      prisma.appointment.count({ where: { appointmentDate: { gte: now }, status: 'scheduled', deletedAt: null } }),

      // Finance
      prisma.financialTransaction.aggregate({ where: { type: 'transfer', deletedAt: null }, _sum: { amount: true }, _count: true }),
      prisma.financialTransaction.aggregate({ where: { type: 'expense', deletedAt: null }, _sum: { amount: true }, _count: true }),
      prisma.financialTransaction.aggregate({ where: { type: 'custody', deletedAt: null }, _sum: { amount: true }, _count: true }),

      // Employee alerts
      prisma.employee.count({ where: { deletedAt: null, status: 'active' } }),
      prisma.employee.findMany({
        where: { deletedAt: null, status: 'active', iqamaExpiryDate: { lte: alertDate, gte: now } },
        select: { id: true, fullName: true, iqamaExpiryDate: true },
        orderBy: { iqamaExpiryDate: 'asc' },
        take: 10,
      }),
      prisma.employee.findMany({
        where: { deletedAt: null, status: 'active', medicalInsuranceExpiryDate: { lte: alertDate, gte: now } },
        select: { id: true, fullName: true, medicalInsuranceExpiryDate: true },
        orderBy: { medicalInsuranceExpiryDate: 'asc' },
        take: 10,
      }),

      // Vehicle alerts
      prisma.vehicle.count({ where: { deletedAt: null, status: 'active' } }),
      prisma.vehicle.findMany({
        where: { deletedAt: null, status: 'active', registrationExpiryDate: { lte: alertDate, gte: now } },
        select: { id: true, vehicleNameOrModel: true, plateNumber: true, registrationExpiryDate: true },
        orderBy: { registrationExpiryDate: 'asc' },
        take: 10,
      }),
      prisma.vehicle.findMany({
        where: { deletedAt: null, status: 'active', insuranceExpiryDate: { lte: alertDate, gte: now } },
        select: { id: true, vehicleNameOrModel: true, plateNumber: true, insuranceExpiryDate: true },
        orderBy: { insuranceExpiryDate: 'asc' },
        take: 10,
      }),
      prisma.vehicle.findMany({
        where: { deletedAt: null, status: 'active', periodicInspectionExpiryDate: { lte: alertDate, gte: now } },
        select: { id: true, vehicleNameOrModel: true, plateNumber: true, periodicInspectionExpiryDate: true },
        orderBy: { periodicInspectionExpiryDate: 'asc' },
        take: 10,
      }),

      // Inventory
      prisma.inventoryItem.count({ where: { deletedAt: null } }),
      prisma.inventoryCategory.count({ where: { deletedAt: null } }),

      // Recent activity
      prisma.auditLog.findMany({
        include: { user: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),

      // Users
      prisma.user.count({ where: { deletedAt: null } }),
    ]);

    const totalTransfers = Number(transfersAgg._sum.amount || 0);
    const totalExpenses = Number(expensesAgg._sum.amount || 0);

    return {
      finance: {
        totalTransfers,
        totalExpenses,
        totalCustody: Number(custodyAgg._sum.amount || 0),
        remaining: totalTransfers - totalExpenses,
      },
      tasks: { total: totalTasks, pending: pendingTasks, inProgress: inProgressTasks, completed: completedTasks },
      appointments: { total: totalAppointments, today: todayAppointments, upcoming: upcomingAppointments },
      employees: {
        total: totalEmployees,
        alerts: { iqamaExpiring, insuranceExpiring },
      },
      vehicles: {
        total: totalVehicles,
        alerts: { registrationExpiring: regExpiring, insuranceExpiring: vInsExpiring, inspectionExpiring: inspExpiring },
      },
      inventory: { totalItems, totalCategories },
      users: { total: totalUsers },
      recentActivity: recentLogs,
    };
  }
}

module.exports = DashboardService;

