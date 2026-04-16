/**
 * Application-wide constants
 */

const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MANAGER: 'manager',
  VIEWER: 'viewer',
};

const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
};

const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  POSTPONED: 'postponed',
};

const EMPLOYEE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

const VEHICLE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  MAINTENANCE: 'maintenance',
};

const TRANSACTION_TYPE = {
  TRANSFER: 'transfer',
  EXPENSE: 'expense',
  CUSTODY: 'custody',
};

const NOTIFICATION_TYPE = {
  EMPLOYEE_EXPIRY: 'employee_expiry',
  VEHICLE_EXPIRY: 'vehicle_expiry',
  APPOINTMENT_REMINDER: 'appointment_reminder',
  TASK_REMINDER: 'task_reminder',
  SYSTEM: 'system',
};

const AUDIT_ACTIONS = {
  LOGIN: 'login',
  LOGOUT: 'logout',
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  STATUS_CHANGE: 'status_change',
  ROLE_CHANGE: 'role_change',
};

const EXPIRY_ALERT_DAYS = 30;

module.exports = {
  ROLES,
  USER_STATUS,
  TASK_STATUS,
  TASK_PRIORITY,
  APPOINTMENT_STATUS,
  EMPLOYEE_STATUS,
  VEHICLE_STATUS,
  TRANSACTION_TYPE,
  NOTIFICATION_TYPE,
  AUDIT_ACTIONS,
  EXPIRY_ALERT_DAYS,
};

