import { useState, useEffect } from 'react';
import { HiSearch } from 'react-icons/hi';
import AuditLogsService from '../services/auditLogs.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ module: '', action: '', page: 1 });

  useEffect(() => { load(); }, [filters.page, filters.module, filters.action]);

  const load = async () => {
    setLoading(true);
    try { const { data: res } = await AuditLogsService.list({ ...filters, limit: 20 }); setLogs(res.data); setMeta(res.meta); }
    catch { /* */ } finally { setLoading(false); }
  };

  const modules = ['auth', 'users', 'roles', 'tasks', 'appointments', 'employees', 'vehicles', 'finance', 'inventory_categories', 'inventory_items', 'settings', 'profile'];
  const actions = ['login', 'logout', 'create', 'update', 'delete', 'status_change'];

  return (
    <div>
      <div className="page-header"><h1 className="page-title">سجل النشاط</h1></div>
      <div className="filter-bar">
        <select className="form-control" value={filters.module} onChange={(e) => setFilters({ ...filters, module: e.target.value, page: 1 })}>
          <option value="">جميع الأقسام</option>
          {modules.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="form-control" value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value, page: 1 })}>
          <option value="">جميع الإجراءات</option>
          {actions.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      {loading ? <LoadingSpinner /> : logs.length === 0 ? <EmptyState message="لا توجد سجلات" /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>المستخدم</th><th>الإجراء</th><th>القسم</th><th>معرف السجل</th><th>IP</th><th>التاريخ</th></tr></thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{log.user?.fullName || '—'}</td>
                  <td><span className="badge badge-info">{log.action}</span></td>
                  <td>{log.module}</td>
                  <td>{log.recordId || '—'}</td>
                  <td>{log.ipAddress || '—'}</td>
                  <td>{new Date(log.createdAt).toLocaleString('ar-SA')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}
    </div>
  );
}

