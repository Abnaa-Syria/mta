import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import AppointmentsService from '../services/appointments.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

export default function Appointments() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ personName: '', appointmentDate: '', appointmentTime: '', doctorName: '', department: '', location: '', notes: '', status: 'scheduled' });

  useEffect(() => { load(); }, [filters.page, filters.status]);

  const load = async () => {
    setLoading(true);
    try { const { data: res } = await AppointmentsService.list({ ...filters, limit: 10 }); setItems(res.data); setMeta(res.meta); }
    catch { /* */ } finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); setFilters({ ...filters, page: 1 }); load(); };

  const openCreate = () => {
    setEditing(null);
    setForm({ personName: '', appointmentDate: '', appointmentTime: '', doctorName: '', department: '', location: '', notes: '', status: 'scheduled' });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      personName: item.personName, appointmentDate: item.appointmentDate?.split('T')[0] || '',
      appointmentTime: item.appointmentTime || '', doctorName: item.doctorName || '',
      department: item.department || '', location: item.location || '', notes: item.notes || '', status: item.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await AppointmentsService.update(editing.id, form); toast.success('تم تحديث الموعد'); }
      else { await AppointmentsService.create(form); toast.success('تم إنشاء الموعد'); }
      setModalOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await AppointmentsService.remove(deleteId); toast.success('تم الحذف'); setDeleteId(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'فشل'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">إدارة المواعيد</h1>
        <button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة موعد</button>
      </div>

      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <input className="form-control" placeholder="بحث..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <button type="submit" className="btn btn-primary btn-icon"><HiSearch /></button>
        </form>
        <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">جميع الحالات</option>
          <option value="scheduled">مجدول</option>
          <option value="completed">مكتمل</option>
          <option value="cancelled">ملغي</option>
          <option value="postponed">مؤجل</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : items.length === 0 ? <EmptyState message="لا توجد مواعيد" /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>الشخص</th><th>التاريخ</th><th>الوقت</th><th>الطبيب</th><th>الموقع</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td>{a.personName}</td>
                  <td>{a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td>{a.appointmentTime || '—'}</td>
                  <td>{a.doctorName || '—'}</td>
                  <td>{a.location || '—'}</td>
                  <td><StatusBadge status={a.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(a)}><HiPencil /></button>
                      <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(a.id)}><HiTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل الموعد' : 'إضافة موعد'}>
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">اسم الشخص *</label><input className="form-control" value={form.personName} onChange={(e) => setForm({ ...form, personName: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">التاريخ *</label><input type="date" className="form-control" value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الوقت</label><input type="time" className="form-control" value={form.appointmentTime} onChange={(e) => setForm({ ...form, appointmentTime: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">الطبيب</label><input className="form-control" value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">القسم</label><input className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">الموقع</label><input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
          </div>
          <div className="form-group">
            <label className="form-label">الحالة</label>
            <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="scheduled">مجدول</option><option value="completed">مكتمل</option><option value="cancelled">ملغي</option><option value="postponed">مؤجل</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">ملاحظات</label><textarea className="form-control" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد من الحذف؟" />
    </div>
  );
}

