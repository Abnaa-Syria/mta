import { HiMenuAlt3, HiLogout, HiBell } from 'react-icons/hi';
import useAuthStore from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function Topbar({ onToggleSidebar }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="topbar">
      <div className="topbar-right">
        <button className="btn btn-icon btn-outline" onClick={onToggleSidebar}>
          <HiMenuAlt3 size={20} />
        </button>
        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>لوحة تحكم المكتب الخاص</h3>
      </div>
      <div className="topbar-left">
        <button className="btn btn-icon btn-outline" onClick={() => navigate('/notifications')}>
          <HiBell size={18} />
        </button>
        <div className="user-menu" onClick={() => navigate('/profile')}>
          <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{user?.fullName || 'المستخدم'}</span>
          <span className="badge badge-info">{user?.role?.nameAr || user?.roleName || ''}</span>
        </div>
        <button className="btn btn-icon btn-outline" onClick={handleLogout} title="تسجيل الخروج">
          <HiLogout size={18} />
        </button>
      </div>
    </div>
  );
}

