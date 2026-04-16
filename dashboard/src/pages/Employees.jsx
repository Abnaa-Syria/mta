import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import EmployeesService from '../services/employees.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

export default function Employees() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: '', profession: '', nationalIdOrIqamaNumber: '', iqamaExpiryDate: '', medicalInsuranceExpiryDate: '', phone: '', nationality: '', notes: '', status: 'active' });

  useEffect(() => { load(); }, [filters.page, filters.status]);

  const load = async () => {
    setLoading(true);
    try { const { data: res } = await EmployeesService.list({ ...filters, limit: 10 }); setItems(res.data); setMeta(res.meta); }
    catch { /* */ } finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); setFilters({ ...filters, page: 1 }); load(); };

  const openCreate = () => { setEditing(null); setForm({ fullName: '', profession: '', nationalIdOrIqamaNumber: '', iqamaExpiryDate: '', medicalInsuranceExpiryDate: '', phone: '', nationality: '', notes: '', status: 'active' }); setModalOpen(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({ fullName: item.fullName, profession: item.profession || '', nationalIdOrIqamaNumber: item.nationalIdOrIqamaNumber || '', iqamaExpiryDate: item.iqamaExpiryDate?.split('T')[0] || '', medicalInsuranceExpiryDate: item.medicalInsuranceExpiryDate?.split('T')[0] || '', phone: item.phone || '', nationality: item.nationality || '', notes: item.notes || '', status: item.status });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const data = { ...form, iqamaExpiryDate: form.iqamaExpiryDate || null, medicalInsuranceExpiryDate: form.medicalInsuranceExpiryDate || null };
      if (editing) { await EmployeesService.update(editing.id, data); toast.success('تم التحديث'); }
      else { await EmployeesService.create(data); toast.success('تم الإنشاء'); }
      setModalOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); } finally { setSaving(false); }
  };

  const handleDelete = async () => { try { await EmployeesService.remove(deleteId); toast.success('تم الحذف'); setDeleteId(null); load(); } catch { toast.error('فشل'); } };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">إدارة الموظفين</h1>
        <button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة موظف</button>
      </div>
      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <input className="form-control" placeholder="بحث..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <button type="submit" className="btn btn-primary btn-icon"><HiSearch /></button>
        </form>
        <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">الكل</option><option value="active">فعال</option><option value="inactive">غير فعال</option>
        </select>
      </div>
      {loading ? <LoadingSpinner /> : items.length === 0 ? <EmptyState message="لا يوجد موظفين" /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>الاسم</th><th>المهنة</th><th>رقم الهوية/الإقامة</th><th>انتهاء الإقامة</th><th>انتهاء التأمين</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id}>
                  <td>{e.fullName}</td><td>{e.profession || '—'}</td><td>{e.nationalIdOrIqamaNumber || '—'}</td>
                  <td>{e.iqamaExpiryDate ? new Date(e.iqamaExpiryDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td>{e.medicalInsuranceExpiryDate ? new Date(e.medicalInsuranceExpiryDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td><StatusBadge status={e.status} /></td>
                  <td><div style={{ display: 'flex', gap: 4 }}><button className="btn btn-sm btn-outline" onClick={() => openEdit(e)}><HiPencil /></button><button className="btn btn-sm btn-danger" onClick={() => setDeleteId(e.id)}><HiTrash /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل الموظف' : 'إضافة موظف'}>
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الاسم الكامل *</label><input className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">المهنة</label><input className="form-control" value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">رقم الهوية/الإقامة</label><input className="form-control" value={form.nationalIdOrIqamaNumber} onChange={(e) => setForm({ ...form, nationalIdOrIqamaNumber: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">الجنسية</label><input className="form-control" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">تاريخ انتهاء الإقامة</label><input type="date" className="form-control" value={form.iqamaExpiryDate} onChange={(e) => setForm({ ...form, iqamaExpiryDate: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">تاريخ انتهاء التأمين</label><input type="date" className="form-control" value={form.medicalInsuranceExpiryDate} onChange={(e) => setForm({ ...form, medicalInsuranceExpiryDate: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الهاتف</label><input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">الحالة</label><select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">فعال</option><option value="inactive">غير فعال</option></select></div>
          </div>
          <div className="form-group"><label className="form-label">ملاحظات</label><textarea className="form-control" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 8 }}><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري...' : 'حفظ'}</button><button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button></div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد؟" />
    </div>
  );
}

