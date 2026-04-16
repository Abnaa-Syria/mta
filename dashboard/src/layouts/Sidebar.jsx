import { NavLink } from 'react-router-dom';
import {
  HiHome, HiUsers, HiShieldCheck, HiClipboardList, HiCalendar,
  HiUserGroup, HiTruck, HiCurrencyDollar, HiArchive, HiBell,
  HiCog, HiUser, HiDocumentText,
} from 'react-icons/hi';

const menuItems = [
  { to: '/', label: 'لوحة التحكم', icon: <HiHome /> },
  { to: '/users', label: 'المستخدمين', icon: <HiUsers /> },
  { to: '/roles', label: 'الأدوار والصلاحيات', icon: <HiShieldCheck /> },
  { to: '/tasks', label: 'المهام', icon: <HiClipboardList /> },
  { to: '/appointments', label: 'المواعيد', icon: <HiCalendar /> },
  { to: '/employees', label: 'الموظفين', icon: <HiUserGroup /> },
  { to: '/vehicles', label: 'المركبات', icon: <HiTruck /> },
  { to: '/finance', label: 'المالية', icon: <HiCurrencyDollar /> },
  { to: '/inventory', label: 'المخزون', icon: <HiArchive /> },
  { to: '/notifications', label: 'الإشعارات', icon: <HiBell /> },
  { to: '/settings', label: 'الإعدادات', icon: <HiCog /> },
  { to: '/profile', label: 'الملف الشخصي', icon: <HiUser /> },
  { to: '/audit-logs', label: 'سجل النشاط', icon: <HiDocumentText /> },
];

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <h2>🏢 MTA</h2>
      </div>
      <ul className="nav-menu">
        {menuItems.map((item) => (
          <li key={item.to} className="nav-item">
            <NavLink
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}

