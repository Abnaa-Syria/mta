import { useState, useEffect } from 'react';
import { HiCurrencyDollar, HiClipboardList, HiCalendar, HiUserGroup, HiTruck, HiArchive } from 'react-icons/hi';
import DashboardService from '../services/dashboard.service';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await DashboardService.getSummary();
      setData(res.data.data);
    } catch {
      // Error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="empty-state"><p>فشل في تحميل البيانات</p></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">لوحة التحكم</h1>
      </div>

      {/* Finance Summary */}
      <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>💰 الملخص المالي</h3>
      <div className="stats-grid">
        <StatCard icon={<HiCurrencyDollar />} label="إجمالي التحويلات" value={data.finance?.totalTransfers?.toLocaleString()} color="primary" />
        <StatCard icon={<HiCurrencyDollar />} label="إجمالي المصروفات" value={data.finance?.totalExpenses?.toLocaleString()} color="danger" />
        <StatCard icon={<HiCurrencyDollar />} label="المتبقي" value={data.finance?.remaining?.toLocaleString()} color="success" />
      </div>

      {/* Tasks Summary */}
      <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>📋 المهام</h3>
      <div className="stats-grid">
        <StatCard icon={<HiClipboardList />} label="إجمالي المهام" value={data.tasks?.total} color="primary" />
        <StatCard icon={<HiClipboardList />} label="قيد الانتظار" value={data.tasks?.pending} color="warning" />
        <StatCard icon={<HiClipboardList />} label="قيد التنفيذ" value={data.tasks?.inProgress} color="info" />
        <StatCard icon={<HiClipboardList />} label="مكتملة" value={data.tasks?.completed} color="success" />
      </div>

      {/* Appointments */}
      <h3 style={{ marginBottom: 12, fontSize: '1rem' }}>📅 المواعيد</h3>
      <div className="stats-grid">
        <StatCard icon={<HiCalendar />} label="مواعيد اليوم" value={data.appointments?.today} color="info" />
        <StatCard icon={<HiCalendar />} label="المواعيد القادمة" value={data.appointments?.upcoming} color="primary" />
      </div>

      {/* Employees & Vehicles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">👥 تنبيهات الموظفين</h3>
          </div>
          <div className="alert-list">
            {data.employees?.alerts?.iqamaExpiring?.length > 0 ? (
              data.employees.alerts.iqamaExpiring.map((emp) => (
                <div key={emp.id} className="alert-item warning">
                  <span>{emp.fullName}</span>
                  <span>انتهاء الإقامة: {new Date(emp.iqamaExpiryDate).toLocaleDateString('ar-SA')}</span>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-secondary)', padding: 12 }}>لا توجد تنبيهات</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🚗 تنبيهات المركبات</h3>
          </div>
          <div className="alert-list">
            {data.vehicles?.alerts?.registrationExpiring?.length > 0 ? (
              data.vehicles.alerts.registrationExpiring.map((v) => (
                <div key={v.id} className="alert-item warning">
                  <span>{v.vehicleNameOrModel} ({v.plateNumber})</span>
                  <span>انتهاء الاستمارة: {new Date(v.registrationExpiryDate).toLocaleDateString('ar-SA')}</span>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-secondary)', padding: 12 }}>لا توجد تنبيهات</p>
            )}
          </div>
        </div>
      </div>

      {/* Summary Row */}
      <div className="stats-grid">
        <StatCard icon={<HiUserGroup />} label="الموظفين" value={data.employees?.total} color="primary" />
        <StatCard icon={<HiTruck />} label="المركبات" value={data.vehicles?.total} color="warning" />
        <StatCard icon={<HiArchive />} label="أصناف المخزون" value={data.inventory?.totalItems} color="info" />
      </div>

      {/* Recent Activity */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-header">
          <h3 className="card-title">📝 آخر النشاطات</h3>
        </div>
        <div className="table-container" style={{ border: 'none', boxShadow: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>المستخدم</th>
                <th>الإجراء</th>
                <th>القسم</th>
                <th>التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {data.recentActivity?.map((log) => (
                <tr key={log.id}>
                  <td>{log.user?.fullName || '—'}</td>
                  <td>{log.action}</td>
                  <td>{log.module}</td>
                  <td>{new Date(log.createdAt).toLocaleString('ar-SA')}</td>
                </tr>
              ))}
              {(!data.recentActivity || data.recentActivity.length === 0) && (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 20 }}>لا توجد نشاطات</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

