import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiCheck, HiCheckCircle } from 'react-icons/hi';
import NotificationsService from '../services/notifications.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);

  useEffect(() => { load(); }, [page]);

  const load = async () => {
    setLoading(true);
    try {
      const { data: res } = await NotificationsService.list({ page, limit: 20 });
      setItems(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
      setMeta(res.meta);
    } catch { /* */ } finally { setLoading(false); }
  };

  const markRead = async (id) => {
    try { await NotificationsService.markAsRead(id); load(); } catch { /* */ }
  };

  const markAllRead = async () => {
    try { await NotificationsService.markAllAsRead(); toast.success('تم تعليم الكل كمقروء'); load(); } catch { /* */ }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">الإشعارات ({unreadCount} غير مقروء)</h1>
        <button className="btn btn-outline" onClick={markAllRead}><HiCheckCircle /> تعليم الكل كمقروء</button>
      </div>
      {loading ? <LoadingSpinner /> : items.length === 0 ? <EmptyState message="لا توجد إشعارات" /> : (
        <div className="table-container">
          {items.map((n) => (
            <div key={n.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', background: n.isRead ? 'transparent' : 'var(--primary-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{n.title}</strong>
                {n.body && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>{n.body}</p>}
                <small style={{ color: 'var(--text-secondary)' }}>{new Date(n.createdAt).toLocaleString('ar-SA')}</small>
              </div>
              {!n.isRead && <button className="btn btn-sm btn-outline" onClick={() => markRead(n.id)}><HiCheck /> قراءة</button>}
            </div>
          ))}
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}

