# 🏢 MTA — نظام إدارة عمليات المكتب الخاص
# MTA — Private Office Operations Management System

<div dir="rtl">

> نظام داخلي متكامل لإدارة العمليات اليومية للمكتب الخاص — يشمل المهام، المواعيد، الموظفين، المركبات، المالية، المخزون، الإشعارات، والإعدادات.

</div>

---

## 📋 Table of Contents / الفهرس

- [Overview / نظرة عامة](#overview)
- [Tech Stack / التقنيات المستخدمة](#tech-stack)
- [Project Structure / هيكل المشروع](#project-structure)
- [Prerequisites / المتطلبات الأساسية](#prerequisites)
- [Getting Started / البدء السريع](#getting-started)
- [Environment Variables / متغيرات البيئة](#environment-variables)
- [Database Setup / إعداد قاعدة البيانات](#database-setup)
- [Running the Project / تشغيل المشروع](#running-the-project)
- [API Documentation / توثيق الـ API](#api-documentation)
- [Default Credentials / بيانات الدخول الافتراضية](#default-credentials)
- [Modules / الوحدات](#modules)
- [Architecture / البنية](#architecture)
- [Security / الأمان](#security)
- [Assumptions / الافتراضات](#assumptions)

---

<a id="overview"></a>
## 🌟 Overview / نظرة عامة

**MTA** is a production-grade internal office operations management platform designed for private office teams. It includes:

- **Backend API**: RESTful API built with Node.js, Express.js, Prisma ORM, MySQL
- **Super Admin Dashboard**: React.js SPA with RTL Arabic-first UI

<div dir="rtl">

**MTA** هو نظام إنتاجي متكامل لإدارة عمليات المكتب الخاص، يشمل:
- **واجهة برمجية (API)**: مبنية بـ Node.js و Express.js و Prisma ORM و MySQL
- **لوحة تحكم المدير**: تطبيق React.js بواجهة عربية RTL

</div>

---

<a id="tech-stack"></a>
## 🛠 Tech Stack / التقنيات المستخدمة

### Backend
| Technology | Purpose |
|---|---|
| **Node.js** + **Express.js** | Server & API framework |
| **MySQL** | Relational database |
| **Prisma ORM** | Database ORM with migrations |
| **JWT** + **Bcrypt** | Authentication & password hashing |
| **Joi** | Request validation |
| **Swagger/OpenAPI** | API documentation |
| **Helmet** | HTTP security headers |
| **CORS** | Cross-origin configuration |
| **express-rate-limit** | Rate limiting |
| **Multer** | File uploads |
| **Morgan** | HTTP logging |

### Dashboard Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **Vite 8** | Build tool |
| **React Router 6** | Client-side routing |
| **Axios** | HTTP client |
| **Zustand** | State management |
| **React Icons** | Icon library |
| **React Hot Toast** | Toast notifications |
| **Headless UI** | Accessible UI primitives |

---

<a id="project-structure"></a>
## 📁 Project Structure / هيكل المشروع

```
MTA/
├── backend/                     # Backend API
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema & models
│   │   └── seed.js              # Database seeding script
│   ├── src/
│   │   ├── config/              # App configuration
│   │   │   ├── index.js         # Environment config
│   │   │   ├── prisma.js        # Prisma client instance
│   │   │   └── swagger.js       # Swagger/OpenAPI setup
│   │   ├── shared/              # Shared utilities & middlewares
│   │   │   ├── constants/       # Enums & constants
│   │   │   ├── helpers/         # Helper functions
│   │   │   ├── middlewares/     # Auth, validation, error, upload
│   │   │   ├── services/       # Shared services (audit, notification)
│   │   │   └── utils/          # Response, pagination, AppError, asyncHandler
│   │   ├── modules/             # Feature modules
│   │   │   ├── auth/           # Authentication
│   │   │   ├── users/          # User management
│   │   │   ├── roles/          # Roles & permissions
│   │   │   ├── dashboard/      # Dashboard aggregation
│   │   │   ├── tasks/          # Task management
│   │   │   ├── appointments/   # Appointment scheduling
│   │   │   ├── employees/      # Employee records
│   │   │   ├── vehicles/       # Vehicle management
│   │   │   ├── finance/        # Financial transactions
│   │   │   ├── inventory/      # Inventory & store
│   │   │   ├── notifications/  # Notification system
│   │   │   ├── settings/       # System settings
│   │   │   ├── profile/        # User profile
│   │   │   ├── uploads/        # File upload handling
│   │   │   └── audit-logs/     # Activity audit logs
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # Server bootstrap
│   ├── .env                     # Environment variables
│   ├── .env.example             # Environment template
│   └── package.json
│
├── dashboard/                   # React Super Admin Dashboard
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── layouts/            # App layouts (Sidebar, Topbar, MainLayout)
│   │   ├── pages/              # Page components (14 pages)
│   │   ├── services/           # API service layer (14 services)
│   │   ├── store/              # Zustand state stores
│   │   ├── styles/             # Global CSS (RTL, Almarai)
│   │   ├── assets/             # Images & SVGs
│   │   ├── App.jsx             # Root component with routing
│   │   └── main.jsx            # Entry point
│   ├── index.html               # HTML template (RTL configured)
│   ├── vite.config.js           # Vite configuration with proxy
│   └── package.json
│
└── README.md                    # This file
```

---

<a id="prerequisites"></a>
## ⚙️ Prerequisites / المتطلبات الأساسية

Ensure the following are installed on your system:

| Requirement | Version |
|---|---|
| **Node.js** | >= 18.x |
| **npm** | >= 9.x |
| **MySQL** | >= 8.0 |

---

<a id="getting-started"></a>
## 🚀 Getting Started / البدء السريع

### 1. Clone the repository

```bash
git clone <repository-url>
cd MTA
```

### 2. Setup Backend

```bash
cd backend
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials and secrets (see [Environment Variables](#environment-variables)).

### 4. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed initial data (super admin, roles, permissions, settings)
npm run prisma:seed
```

### 5. Start Backend Server

```bash
# Development mode (with hot-reload)
npm run dev

# OR Production mode
npm start
```

The API server will run at: `http://localhost:5000`
Swagger docs available at: `http://localhost:5000/api-docs`

### 6. Setup Dashboard

```bash
cd ../dashboard
npm install
```

### 7. Start Dashboard

```bash
npm run dev
```

The dashboard will run at: `http://localhost:5173`

---

<a id="environment-variables"></a>
## 🔐 Environment Variables / متغيرات البيئة

Create `backend/.env` based on `backend/.env.example`:

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | MySQL connection string | `mysql://root:password@localhost:3306/mta_db` |
| `JWT_SECRET` | JWT signing secret | — (**change this!**) |
| `JWT_REFRESH_SECRET` | Refresh token secret | — (**change this!**) |
| `JWT_EXPIRES_IN` | Access token expiry | `1d` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `UPLOAD_DIR` | Upload directory | `uploads` |
| `MAX_FILE_SIZE` | Max upload size (bytes) | `5242880` (5MB) |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15min) |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |

> ⚠️ **Important**: Always change `JWT_SECRET` and `JWT_REFRESH_SECRET` in production!

---

<a id="database-setup"></a>
## 🗄 Database Setup / إعداد قاعدة البيانات

### Create MySQL Database

```sql
CREATE DATABASE mta_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Prisma Commands

| Command | Description |
|---|---|
| `npm run prisma:generate` | Generate Prisma client from schema |
| `npm run prisma:migrate` | Run migrations (development) |
| `npm run prisma:migrate:prod` | Deploy migrations (production) |
| `npm run prisma:seed` | Seed initial data |
| `npm run prisma:studio` | Open Prisma Studio (DB browser) |
| `npm run prisma:reset` | Reset DB and re-run migrations + seed |

### Seed Data Includes

- **4 Roles**: super_admin, admin, manager, viewer
- **35+ Permissions**: Organized by module (users, roles, tasks, appointments, employees, vehicles, finance, inventory, notifications, settings, audit, dashboard)
- **1 Super Admin User**: `admin@mta.com` / `Admin@123`
- **6 Default Settings**: Office name, language, alert days, etc.

---

<a id="running-the-project"></a>
## ▶️ Running the Project / تشغيل المشروع

### Development

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Dashboard:**
```bash
cd dashboard
npm run dev
```

### Production Build

**Backend:**
```bash
cd backend
npm start
```

**Dashboard:**
```bash
cd dashboard
npm run build
npm run preview
```

---

<a id="api-documentation"></a>
## 📖 API Documentation / توثيق الـ API

Full Swagger/OpenAPI documentation is available at:

```
http://localhost:5000/api-docs
```

### API Base URL

```
http://localhost:5000/api/v1
```

### Health Check

```
GET http://localhost:5000/api/health
```

### API Response Format

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 50, "totalPages": 5 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Email is required" }]
}
```

---

<a id="default-credentials"></a>
## 🔑 Default Credentials / بيانات الدخول الافتراضية

| Field | Value |
|---|---|
| **Email** | `admin@mta.com` |
| **Password** | `Admin@123` |
| **Role** | Super Admin (مدير النظام) |

> ⚠️ **Change the default password immediately in production!**

---

<a id="modules"></a>
## 📦 Modules / الوحدات

| # | Module | Backend API | Dashboard Page | Description |
|---|---|---|---|---|
| 1 | **Auth** | ✅ | ✅ Login | تسجيل الدخول والمصادقة |
| 2 | **Users** | ✅ | ✅ | إدارة المستخدمين والمشرفين |
| 3 | **Roles & Permissions** | ✅ | ✅ | إدارة الأدوار والصلاحيات |
| 4 | **Dashboard** | ✅ | ✅ | لوحة التحكم والملخصات |
| 5 | **Tasks** | ✅ | ✅ | إدارة المهام |
| 6 | **Appointments** | ✅ | ✅ | إدارة المواعيد |
| 7 | **Employees** | ✅ | ✅ | إدارة الموظفين |
| 8 | **Vehicles** | ✅ | ✅ | إدارة المركبات |
| 9 | **Finance** | ✅ | ✅ | إدارة المالية |
| 10 | **Inventory** | ✅ | ✅ | إدارة المخزون |
| 11 | **Notifications** | ✅ | ✅ | نظام الإشعارات |
| 12 | **Settings** | ✅ | ✅ | إعدادات النظام |
| 13 | **Profile** | ✅ | ✅ | الملف الشخصي |
| 14 | **Uploads** | ✅ | — | رفع الملفات |
| 15 | **Audit Logs** | ✅ | ✅ | سجل النشاط |

### API Routes Summary

| Module | Endpoints |
|---|---|
| `POST /auth/login` | Login |
| `POST /auth/logout` | Logout |
| `POST /auth/refresh-token` | Refresh JWT |
| `GET /users` `POST /users` `GET /users/:id` `PUT /users/:id` `PATCH /users/:id/status` `DELETE /users/:id` | Users CRUD |
| `GET /roles` `POST /roles` `GET /roles/:id` `PUT /roles/:id` `DELETE /roles/:id` `PUT /roles/:id/permissions` | Roles & Permissions |
| `GET /dashboard/summary` | Dashboard aggregation |
| `GET /tasks` `POST /tasks` `GET /tasks/:id` `PUT /tasks/:id` `PATCH /tasks/:id/status` `DELETE /tasks/:id` | Tasks CRUD |
| `GET /appointments` `POST /appointments` `GET /appointments/:id` `PUT /appointments/:id` `PATCH /appointments/:id/status` `DELETE /appointments/:id` | Appointments CRUD |
| `GET /employees` `POST /employees` `GET /employees/:id` `PUT /employees/:id` `DELETE /employees/:id` | Employees CRUD |
| `GET /vehicles` `POST /vehicles` `GET /vehicles/:id` `PUT /vehicles/:id` `DELETE /vehicles/:id` | Vehicles CRUD |
| `GET /finance` `POST /finance` `GET /finance/:id` `PUT /finance/:id` `DELETE /finance/:id` `GET /finance/summary` | Finance CRUD + Summary |
| `GET /inventory/categories` `POST /inventory/categories` `GET /inventory/items` `POST /inventory/items` `PUT /inventory/items/:id` `DELETE /inventory/items/:id` | Inventory CRUD |
| `GET /notifications` `PATCH /notifications/:id/read` `PATCH /notifications/read-all` | Notifications |
| `GET /settings` `PUT /settings` | Settings |
| `GET /profile` `PUT /profile` `PUT /profile/password` `POST /profile/avatar` | Profile |
| `POST /uploads` `POST /uploads/avatar` | File uploads |
| `GET /audit-logs` | Audit Logs |

---

<a id="architecture"></a>
## 🏗 Architecture / البنية

### Backend Architecture

The backend follows **MVC + Service Layer** architecture:

```
Route → Controller → Service → Prisma (Database)
           ↓
      Validation (Joi)
           ↓
     Middleware (Auth, RBAC)
```

- **Routes**: Define endpoints and apply middleware
- **Controllers**: Handle HTTP request/response
- **Services**: Contain business logic
- **Validators**: Joi schemas for request validation
- **Middlewares**: Auth, RBAC, upload, error handling
- **Shared Utilities**: Response formatter, async handler, AppError, pagination

### Frontend Architecture

The dashboard follows a **modular page-based** architecture:

```
App → Router → Layout → Page → Components
                          ↓
                     API Service → Axios → Backend
                          ↓
                     Zustand Store (Auth State)
```

- **Pages**: Thin page components per module
- **Components**: Reusable UI (Modal, Pagination, StatCard, StatusBadge, etc.)
- **Services**: API layer per module
- **Store**: Zustand for auth state management
- **Layouts**: Sidebar + Topbar + MainLayout

### Database Models

| Model | Table | Key Features |
|---|---|---|
| Role | `roles` | System roles with permissions |
| Permission | `permissions` | Granular permissions by module |
| RolePermission | `role_permissions` | Many-to-many role↔permission |
| User | `users` | Auth, profile, soft delete |
| Task | `tasks` | Status, priority, assignee |
| Appointment | `appointments` | Date, time, status |
| Employee | `employees` | Expiry dates, national ID |
| Vehicle | `vehicles` | Registration, insurance, inspection expiry |
| FinancialTransaction | `financial_transactions` | Type (transfer/expense/custody), amount |
| InventoryCategory | `inventory_categories` | Item grouping |
| InventoryItem | `inventory_items` | Quantity, min stock, category |
| Notification | `notifications` | In-app notifications |
| Setting | `settings` | Key-value system config |
| AuditLog | `audit_logs` | Activity logging |

---

<a id="security"></a>
## 🔒 Security / الأمان

| Feature | Implementation |
|---|---|
| **Authentication** | JWT access + refresh tokens |
| **Password Hashing** | Bcrypt with 12 salt rounds |
| **RBAC** | Role-based access with granular permissions |
| **HTTP Headers** | Helmet security headers |
| **CORS** | Configurable allowed origins |
| **Rate Limiting** | 100 requests per 15 minutes |
| **Input Validation** | Joi schemas on all inputs |
| **Soft Delete** | Records flagged, not permanently removed |
| **Error Handling** | Centralized — no sensitive info leakage |
| **Environment Variables** | Secrets never hardcoded |
| **File Upload Validation** | Size limit, file type restrictions |
| **Audit Logging** | Critical actions tracked |

---

<a id="assumptions"></a>
## 📝 Assumptions / الافتراضات

<div dir="rtl">

1. **النظام داخلي فقط** — لا يوجد تسجيل عام، المستخدمون يُنشؤون بواسطة المشرفين فقط.
2. **العربية هي اللغة الأساسية** — جميع الواجهات RTL مع خط Almarai.
3. **أربعة أدوار أساسية**: مدير النظام، مشرف، مدير، مشاهد — قابلة للتوسيع.
4. **الحذف الناعم** — السجلات تُعلَّم كمحذوفة بدلاً من الحذف الفعلي.
5. **MySQL 8+** — مع مجموعة أحرف `utf8mb4` لدعم العربية بالكامل.
6. **التوكن** — Access token صالح ليوم واحد، Refresh token صالح لـ 7 أيام.
7. **المالية** — نظام تتبع مالي تشغيلي وليس نظام محاسبة ERP.
8. **الإشعارات** — داخل التطبيق فقط حالياً، قابلة للتوسيع لتشمل Push/Email.
9. **رفع الملفات** — تُخزن محلياً في مجلد `uploads/`، قابل للتغيير لـ S3/Cloud لاحقاً.
10. **تنبيهات الانتهاء** — 30 يوم افتراضي قبل انتهاء الإقامة/التأمين/الفحص.

</div>

1. **Internal system only** — No public registration; users created by admins only.
2. **Arabic-first** — All UI is RTL with Almarai font.
3. **Four base roles**: super_admin, admin, manager, viewer — extensible.
4. **Soft delete** — Records flagged as deleted instead of permanent removal.
5. **MySQL 8+** — With `utf8mb4` character set for full Arabic support.
6. **Tokens** — Access token valid for 1 day, refresh token for 7 days.
7. **Finance** — Operational tracking, not full ERP accounting.
8. **Notifications** — In-app only currently; extensible for Push/Email.
9. **File uploads** — Stored locally in `uploads/` folder; can be changed to S3/Cloud.
10. **Expiry alerts** — Default 30 days before iqama/insurance/inspection expiry.

---

## 📄 License / الترخيص

Private — Internal use only.

---

<div dir="rtl" align="center">

**تم البناء بعناية هندسية لإدارة عمليات المكتب الخاص** 🏢

</div>

