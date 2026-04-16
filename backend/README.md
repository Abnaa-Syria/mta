# 🔧 MTA Backend — واجهة برمجية لنظام إدارة المكتب الخاص
# MTA Backend — Office Operations Management API

## 📋 Overview / نظرة عامة

Production-grade RESTful API built with Node.js, Express.js, Prisma ORM, and MySQL for the MTA private office operations management system.

<div dir="rtl">
واجهة برمجية (API) متكاملة مبنية بـ Node.js و Express.js و Prisma ORM و MySQL لنظام إدارة عمليات المكتب الخاص.
</div>

---

## ⚙️ Prerequisites / المتطلبات

- **Node.js** >= 18.x
- **npm** >= 9.x
- **MySQL** >= 8.0

---

## 🚀 Installation / التثبيت

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your MySQL credentials and secrets
# ثم عدّل ملف .env ببيانات MySQL الخاصة بك
```

---

## 🗄 Database / قاعدة البيانات

### Create MySQL Database

```sql
CREATE DATABASE mta_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Prisma Commands / أوامر Prisma

```bash
# Generate Prisma client — توليد عميل Prisma
npm run prisma:generate

# Run database migrations — تشغيل الترحيلات
npm run prisma:migrate

# Seed initial data — زرع البيانات الأولية
npm run prisma:seed

# Open Prisma Studio (DB browser) — فتح متصفح قاعدة البيانات
npm run prisma:studio

# Reset database (CAUTION) — إعادة تعيين قاعدة البيانات
npm run prisma:reset

# Deploy migrations (production) — نشر الترحيلات (إنتاج)
npm run prisma:migrate:prod
```

### Seed Data / البيانات الأولية

The seed script creates:

| Data | Details |
|---|---|
| **Permissions** | 35+ permissions across 12 modules |
| **Roles** | super_admin, admin, manager, viewer |
| **Role-Permissions** | Full access for super_admin, all except delete roles/users for admin, view-only for viewer |
| **Super Admin User** | Email: `admin@mta.com` / Password: `Admin@123` |
| **Settings** | 6 default system settings |

---

## ▶️ Running / التشغيل

```bash
# Development mode with auto-reload — وضع التطوير
npm run dev

# Production mode — وضع الإنتاج
npm start
```

The server starts at `http://localhost:5000` (configurable via `PORT` env var).

---

## 📖 API Documentation / توثيق الـ API

Swagger/OpenAPI docs are available at:

```
http://localhost:5000/api-docs
```

### Health Check

```
GET http://localhost:5000/api/health
```

---

## 🔐 Environment Variables / متغيرات البيئة

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment (`development` / `production`) | `development` |
| `DATABASE_URL` | MySQL connection string | — |
| `JWT_SECRET` | JWT access token secret | — |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | — |
| `JWT_EXPIRES_IN` | Access token lifetime | `1d` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime | `7d` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `UPLOAD_DIR` | File uploads directory | `uploads` |
| `MAX_FILE_SIZE` | Max upload size in bytes | `5242880` (5MB) |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | `900000` (15min) |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |

> ⚠️ **You MUST change `JWT_SECRET` and `JWT_REFRESH_SECRET` before deploying to production!**

---

## 🏗 Architecture / البنية

### Folder Structure

```
backend/
├── prisma/
│   ├── schema.prisma          # Database models, enums, relations
│   └── seed.js                # Seed data script
├── src/
│   ├── config/
│   │   ├── index.js           # Central config from env vars
│   │   ├── prisma.js          # Prisma client singleton
│   │   └── swagger.js         # Swagger/OpenAPI config
│   ├── shared/
│   │   ├── constants/index.js # Enums & constants
│   │   ├── helpers/           # Date helpers
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js      # JWT auth + RBAC
│   │   │   ├── validate.middleware.js  # Joi validation
│   │   │   ├── upload.middleware.js    # Multer file upload
│   │   │   └── error.middleware.js     # Global error handler
│   │   ├── services/
│   │   │   ├── audit.service.js        # Audit logging
│   │   │   └── notification.service.js # Notification creation
│   │   └── utils/
│   │       ├── AppError.js     # Custom error class
│   │       ├── asyncHandler.js # Async/await error wrapper
│   │       ├── pagination.js   # Pagination utility
│   │       └── response.js     # Standard response formatter
│   ├── modules/
│   │   ├── auth/              # Authentication module
│   │   ├── users/             # Users management
│   │   ├── roles/             # Roles & permissions
│   │   ├── dashboard/         # Dashboard aggregation
│   │   ├── tasks/             # Task management
│   │   ├── appointments/      # Appointment scheduling
│   │   ├── employees/         # Employee records
│   │   ├── vehicles/          # Vehicle management
│   │   ├── finance/           # Financial transactions
│   │   ├── inventory/         # Inventory/store
│   │   ├── notifications/     # Notifications
│   │   ├── settings/          # System settings
│   │   ├── profile/           # User profile
│   │   ├── uploads/           # File uploads
│   │   └── audit-logs/        # Activity audit logs
│   ├── app.js                 # Express app setup
│   └── server.js              # Server bootstrap
├── .env                       # Environment variables
├── .env.example               # Environment template
└── package.json
```

### Module Structure

Each module follows a consistent pattern:

```
module/
├── module.route.js            # Express routes + middleware binding
├── module.controller.js       # Request handling
├── module.service.js          # Business logic
└── module.validation.js       # Joi validation schemas
```

### Request Flow

```
Client Request
    ↓
Express Middleware (Helmet, CORS, Rate Limit, JSON Parser)
    ↓
Route → Auth Middleware (JWT verify) → Permission Middleware (RBAC)
    ↓
Validation Middleware (Joi schema)
    ↓
Controller (HTTP handling)
    ↓
Service (Business logic)
    ↓
Prisma ORM → MySQL Database
    ↓
Response Formatter → Client
```

---

## 📡 API Endpoints / نقاط الوصول

All routes are prefixed with `/api/v1`.

### Auth — المصادقة
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/login` | Login |
| `POST` | `/auth/logout` | Logout |
| `POST` | `/auth/refresh-token` | Refresh JWT tokens |

### Users — المستخدمون
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/users` | List users (paginated, filterable) |
| `POST` | `/users` | Create user |
| `GET` | `/users/:id` | Get user details |
| `PUT` | `/users/:id` | Update user |
| `PATCH` | `/users/:id/status` | Activate/deactivate user |
| `DELETE` | `/users/:id` | Soft delete user |

### Roles — الأدوار
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/roles` | List roles |
| `POST` | `/roles` | Create role |
| `GET` | `/roles/:id` | Get role with permissions |
| `PUT` | `/roles/:id` | Update role |
| `DELETE` | `/roles/:id` | Delete role |
| `PUT` | `/roles/:id/permissions` | Assign permissions to role |

### Dashboard — لوحة التحكم
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/dashboard/summary` | Full dashboard aggregation |

### Tasks — المهام
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/tasks` | List tasks (paginated, filterable) |
| `POST` | `/tasks` | Create task |
| `GET` | `/tasks/:id` | Get task details |
| `PUT` | `/tasks/:id` | Update task |
| `PATCH` | `/tasks/:id/status` | Change task status |
| `DELETE` | `/tasks/:id` | Soft delete task |

### Appointments — المواعيد
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/appointments` | List appointments (filterable) |
| `POST` | `/appointments` | Create appointment |
| `GET` | `/appointments/:id` | Get appointment details |
| `PUT` | `/appointments/:id` | Update appointment |
| `PATCH` | `/appointments/:id/status` | Change status |
| `DELETE` | `/appointments/:id` | Soft delete |

### Employees — الموظفون
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/employees` | List employees |
| `POST` | `/employees` | Create employee |
| `GET` | `/employees/:id` | Get employee details |
| `PUT` | `/employees/:id` | Update employee |
| `DELETE` | `/employees/:id` | Soft delete |

### Vehicles — المركبات
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/vehicles` | List vehicles |
| `POST` | `/vehicles` | Create vehicle |
| `GET` | `/vehicles/:id` | Get vehicle details |
| `PUT` | `/vehicles/:id` | Update vehicle |
| `DELETE` | `/vehicles/:id` | Soft delete |

### Finance — المالية
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/finance` | List transactions |
| `POST` | `/finance` | Create transaction |
| `GET` | `/finance/summary` | Financial summary |
| `GET` | `/finance/:id` | Get transaction details |
| `PUT` | `/finance/:id` | Update transaction |
| `DELETE` | `/finance/:id` | Soft delete |

### Inventory — المخزون
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/inventory/categories` | List categories |
| `POST` | `/inventory/categories` | Create category |
| `PUT` | `/inventory/categories/:id` | Update category |
| `DELETE` | `/inventory/categories/:id` | Delete category |
| `GET` | `/inventory/items` | List items |
| `POST` | `/inventory/items` | Create item |
| `GET` | `/inventory/items/:id` | Get item details |
| `PUT` | `/inventory/items/:id` | Update item |
| `DELETE` | `/inventory/items/:id` | Soft delete item |

### Notifications — الإشعارات
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/notifications` | List notifications |
| `PATCH` | `/notifications/:id/read` | Mark as read |
| `PATCH` | `/notifications/read-all` | Mark all as read |

### Settings — الإعدادات
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/settings` | Get all settings |
| `PUT` | `/settings` | Update settings |

### Profile — الملف الشخصي
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/profile` | Get current user profile |
| `PUT` | `/profile` | Update profile |
| `PUT` | `/profile/password` | Change password |
| `POST` | `/profile/avatar` | Upload avatar |

### Uploads — رفع الملفات
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/uploads` | Upload file |
| `POST` | `/uploads/avatar` | Upload avatar image |

### Audit Logs — سجل النشاط
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/audit-logs` | List audit logs (filterable) |

---

## 🔒 Security Features / ميزات الأمان

- **JWT Authentication** — Access + refresh tokens
- **Bcrypt Password Hashing** — 12 salt rounds
- **Role-Based Access Control (RBAC)** — Granular permission system
- **Helmet** — Secure HTTP headers
- **CORS** — Configurable cross-origin policy
- **Rate Limiting** — Protection against brute force
- **Input Validation** — Joi schemas on all endpoints
- **Centralized Error Handling** — No sensitive data leakage
- **Soft Delete** — Data preservation strategy
- **Audit Logging** — Critical action tracking

---

## 📝 NPM Scripts / أوامر npm

| Script | Command | Description |
|---|---|---|
| `npm start` | `node src/server.js` | Start production server |
| `npm run dev` | `nodemon src/server.js` | Start development server |
| `npm run prisma:generate` | `npx prisma generate` | Generate Prisma client |
| `npm run prisma:migrate` | `npx prisma migrate dev` | Run dev migrations |
| `npm run prisma:migrate:prod` | `npx prisma migrate deploy` | Deploy production migrations |
| `npm run prisma:seed` | `node prisma/seed.js` | Seed database |
| `npm run prisma:studio` | `npx prisma studio` | Open Prisma Studio |
| `npm run prisma:reset` | `npx prisma migrate reset --force` | Reset DB completely |

