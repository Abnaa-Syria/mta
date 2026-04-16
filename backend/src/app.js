const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const swaggerSpec = require('./config/swagger');
const { errorHandler, notFoundHandler } = require('./shared/middlewares/error.middleware');

// Import routes
const authRoutes = require('./modules/auth/auth.route');
const usersRoutes = require('./modules/users/users.route');
const rolesRoutes = require('./modules/roles/roles.route');
const dashboardRoutes = require('./modules/dashboard/dashboard.route');
const tasksRoutes = require('./modules/tasks/tasks.route');
const appointmentsRoutes = require('./modules/appointments/appointments.route');
const employeesRoutes = require('./modules/employees/employees.route');
const vehiclesRoutes = require('./modules/vehicles/vehicles.route');
const financeRoutes = require('./modules/finance/finance.route');
const inventoryRoutes = require('./modules/inventory/inventory.route');
const notificationsRoutes = require('./modules/notifications/notifications.route');
const settingsRoutes = require('./modules/settings/settings.route');
const profileRoutes = require('./modules/profile/profile.route');
const uploadsRoutes = require('./modules/uploads/uploads.route');
const auditLogsRoutes = require('./modules/audit-logs/audit-logs.route');

const app = express();

// ==================== SECURITY ====================
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    message: 'تم تجاوز عدد الطلبات المسموح. حاول مرة أخرى لاحقاً',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: config.isDev, // في development، لا نحسب الطلبات الناجحة
  skipFailedRequests: false,
});
app.use('/api/', limiter);

// ==================== PARSING ====================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================== LOGGING ====================
if (config.isDev) {
  app.use(morgan('dev'));
}

// ==================== STATIC FILES ====================
const fs = require('fs');
const uploadsDir = path.join(__dirname, '..', config.upload.dir);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// ==================== SWAGGER ====================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'MTA API Documentation',
}));

// ==================== API ROUTES ====================
const API_PREFIX = '/api/v1';

app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/users`, usersRoutes);
app.use(`${API_PREFIX}/roles`, rolesRoutes);
app.use(`${API_PREFIX}/dashboard`, dashboardRoutes);
app.use(`${API_PREFIX}/tasks`, tasksRoutes);
app.use(`${API_PREFIX}/appointments`, appointmentsRoutes);
app.use(`${API_PREFIX}/employees`, employeesRoutes);
app.use(`${API_PREFIX}/vehicles`, vehiclesRoutes);
app.use(`${API_PREFIX}/finance`, financeRoutes);
app.use(`${API_PREFIX}/inventory`, inventoryRoutes);
app.use(`${API_PREFIX}/notifications`, notificationsRoutes);
app.use(`${API_PREFIX}/settings`, settingsRoutes);
app.use(`${API_PREFIX}/profile`, profileRoutes);
app.use(`${API_PREFIX}/uploads`, uploadsRoutes);
app.use(`${API_PREFIX}/audit-logs`, auditLogsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'MTA API is running', timestamp: new Date().toISOString() });
});

// ==================== ERROR HANDLING ====================
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

