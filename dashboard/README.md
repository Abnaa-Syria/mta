# 🖥 MTA Dashboard — لوحة تحكم المدير
# MTA Dashboard — Super Admin Dashboard

## 📋 Overview / نظرة عامة

Modern Arabic-first RTL Super Admin dashboard built with React 19, Vite 8, and Zustand for the MTA private office operations management system.

<div dir="rtl">
لوحة تحكم المدير العام — واجهة عربية حديثة RTL مبنية بـ React 19 و Vite 8 لنظام إدارة المكتب الخاص.
</div>

---

## ⚙️ Prerequisites / المتطلبات

- **Node.js** >= 18.x
- **npm** >= 9.x
- Backend API running (see `../backend/README.md`)

---

## 🚀 Installation / التثبيت

```bash
# Install dependencies
npm install
```

---

## ▶️ Running / التشغيل

```bash
# Development mode — وضع التطوير
npm run dev

# Production build — بناء الإنتاج
npm run build

# Preview production build — معاينة بناء الإنتاج
npm run preview
```

The dashboard runs at `http://localhost:5173` in development mode.

> The Vite dev server proxies `/api` and `/uploads` requests to `http://localhost:5000` (backend).

---

## 🔑 Login / تسجيل الدخول

Use the seeded super admin credentials:

| Field | Value |
|---|---|
| **Email** | `admin@mta.com` |
| **Password** | `Admin@123` |

---

## 🛠 Tech Stack / التقنيات

| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **Vite 8** | Build tool & dev server |
| **React Router 6** | Client-side routing |
| **Axios** | HTTP client with interceptors |
| **Zustand** | Lightweight state management |
| **React Icons** | Icon library |
| **React Hot Toast** | Toast notifications |
| **Headless UI** | Accessible UI primitives |
| **Almarai Font** | Arabic-first typography |

---

## 🏗 Architecture / البنية

### Folder Structure

```
dashboard/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/                 # Images & static files
│   ├── components/             # Reusable UI components
│   │   ├── ConfirmDialog.jsx   # Delete/action confirmation
│   │   ├── EmptyState.jsx      # Empty data state
│   │   ├── LoadingSpinner.jsx  # Loading indicator
│   │   ├── Modal.jsx           # Reusable modal
│   │   ├── Pagination.jsx      # Table pagination
│   │   ├── StatCard.jsx        # Statistics card
│   │   └── StatusBadge.jsx     # Status indicator badge
│   ├── layouts/
│   │   ├── MainLayout.jsx      # Main app layout wrapper
│   │   ├── Sidebar.jsx         # Navigation sidebar (RTL)
│   │   └── Topbar.jsx          # Top navigation bar
│   ├── pages/                  # Page components
│   │   ├── Login.jsx           # Auth login page
│   │   ├── Dashboard.jsx       # Home dashboard
│   │   ├── Users.jsx           # User management
│   │   ├── Roles.jsx           # Roles & permissions
│   │   ├── Tasks.jsx           # Task management
│   │   ├── Appointments.jsx    # Appointments
│   │   ├── Employees.jsx       # Employee records
│   │   ├── Vehicles.jsx        # Vehicle management
│   │   ├── Finance.jsx         # Financial transactions
│   │   ├── Inventory.jsx       # Inventory/store
│   │   ├── Notifications.jsx   # Notifications center
│   │   ├── Settings.jsx        # System settings
│   │   ├── Profile.jsx         # User profile
│   │   └── AuditLogs.jsx       # Activity logs
│   ├── services/               # API service layer
│   │   ├── api.js              # Axios instance + interceptors
│   │   ├── auth.service.js     # Auth API calls
│   │   ├── users.service.js    # Users API
│   │   ├── roles.service.js    # Roles API
│   │   ├── dashboard.service.js
│   │   ├── tasks.service.js
│   │   ├── appointments.service.js
│   │   ├── employees.service.js
│   │   ├── vehicles.service.js
│   │   ├── finance.service.js
│   │   ├── inventory.service.js
│   │   ├── notifications.service.js
│   │   ├── settings.service.js
│   │   ├── profile.service.js
│   │   └── auditLogs.service.js
│   ├── store/
│   │   └── authStore.js        # Zustand auth state
│   ├── styles/
│   │   └── index.css           # Global styles (RTL, Almarai)
│   ├── App.jsx                 # Root component + routing
│   └── main.jsx                # Entry point
├── index.html                  # HTML template (RTL dir="rtl")
├── vite.config.js              # Vite config with proxy
└── package.json
```

### UI Design Principles / مبادئ التصميم

- **Arabic-first** — All text and labels in Arabic
- **RTL by default** — Right-to-left layout globally
- **Almarai font** — Consistent Arabic typography
- **Responsive** — Works on desktop and tablet
- **Modern admin style** — Clean, professional UI
- **Reusable components** — Modal, Pagination, StatCard, StatusBadge, ConfirmDialog
- **Loading states** — Spinner shown during API calls
- **Empty states** — Informative empty data views
- **Toast notifications** — Success/error feedback
- **Confirmation dialogs** — Before destructive actions

### Authentication Flow / تدفق المصادقة

```
Login Page → POST /auth/login → Store tokens in localStorage
    ↓
Auth Store (Zustand) → Persist user data
    ↓
Protected Routes → Check auth status
    ↓
API Interceptor → Auto-attach JWT token
    ↓
401 Error → Try refresh token → Redirect to login if expired
```

---

## 📄 Pages / الصفحات

| Page | Route | Description |
|---|---|---|
| Login | `/login` | تسجيل الدخول |
| Dashboard | `/` | لوحة التحكم الرئيسية |
| Users | `/users` | إدارة المستخدمين |
| Roles | `/roles` | الأدوار والصلاحيات |
| Tasks | `/tasks` | إدارة المهام |
| Appointments | `/appointments` | إدارة المواعيد |
| Employees | `/employees` | إدارة الموظفين |
| Vehicles | `/vehicles` | إدارة المركبات |
| Finance | `/finance` | إدارة المالية |
| Inventory | `/inventory` | إدارة المخزون |
| Notifications | `/notifications` | مركز الإشعارات |
| Settings | `/settings` | الإعدادات |
| Profile | `/profile` | الملف الشخصي |
| Audit Logs | `/audit-logs` | سجل النشاط |

---

## 🔧 Environment Variables / متغيرات البيئة

Optional — The dashboard uses Vite's proxy in development. For custom API URL:

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

---

## 📝 NPM Scripts / أوامر npm

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `vite` | Start development server |
| `npm run build` | `vite build` | Build for production |
| `npm run preview` | `vite preview` | Preview production build |
| `npm run lint` | `eslint .` | Run ESLint |

---

## 🔗 Backend Integration / التكامل مع الـ Backend

The dashboard communicates with the backend API via the service layer in `src/services/`.

In development, Vite proxies:
- `/api/*` → `http://localhost:5000/api/*`
- `/uploads/*` → `http://localhost:5000/uploads/*`

In production, configure `VITE_API_URL` or set up a reverse proxy (e.g., Nginx).
