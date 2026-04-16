import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import VehiclesService from '../services/vehicles.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

export default function Vehicles() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ vehicleNameOrModel: '', plateNumber: '', brand: '', year: '', color: '', registrationExpiryDate: '', insuranceExpiryDate: '', periodicInspectionExpiryDate: '', notes: '', status: 'active' });

  useEffect(() => { load(); }, [filters.page, filters.status]);

  const load = async () => {
    setLoading(true);
    try { const { data: res } = await VehiclesService.list({ ...filters, limit: 10 }); setItems(res.data); setMeta(res.meta); }
    catch { /* */ } finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); setFilters({ ...filters, page: 1 }); load(); };
  const openCreate = () => { setEditing(null); setForm({ vehicleNameOrModel: '', plateNumber: '', brand: '', year: '', color: '', registrationExpiryDate: '', insuranceExpiryDate: '', periodicInspectionExpiryDate: '', notes: '', status: 'active' }); setModalOpen(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({ vehicleNameOrModel: item.vehicleNameOrModel, plateNumber: item.plateNumber || '', brand: item.brand || '', year: item.year || '', color: item.color || '', registrationExpiryDate: item.registrationExpiryDate?.split('T')[0] || '', insuranceExpiryDate: item.insuranceExpiryDate?.split('T')[0] || '', periodicInspectionExpiryDate: item.periodicInspectionExpiryDate?.split('T')[0] || '', notes: item.notes || '', status: item.status });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const data = { ...form, year: form.year ? parseInt(form.year) : null, registrationExpiryDate: form.registrationExpiryDate || null, insuranceExpiryDate: form.insuranceExpiryDate || null, periodicInspectionExpiryDate: form.periodicInspectionExpiryDate || null };
      if (editing) { await VehiclesService.update(editing.id, data); toast.success('تم التحديث'); }
      else { await VehiclesService.create(data); toast.success('تم الإنشاء'); }
      setModalOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'خطأ'); } finally { setSaving(false); }
  };

  const handleDelete = async () => { try { await VehiclesService.remove(deleteId); toast.success('تم'); setDeleteId(null); load(); } catch { toast.error('فشل'); } };

  return (
    <div>
      <div className="page-header"><h1 className="page-title">إدارة المركبات</h1><button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة مركبة</button></div>
      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}><input className="form-control" placeholder="بحث..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /><button type="submit" className="btn btn-primary btn-icon"><HiSearch /></button></form>
        <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}><option value="">الكل</option><option value="active">فعال</option><option value="inactive">غير فعال</option><option value="maintenance">صيانة</option></select>
      </div>
      {loading ? <LoadingSpinner /> : items.length === 0 ? <EmptyState message="لا توجد مركبات" /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>الاسم/الموديل</th><th>اللوحة</th><th>الماركة</th><th>انتهاء الاستمارة</th><th>انتهاء التأمين</th><th>الفحص</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {items.map((v) => (
                <tr key={v.id}>
                  <td>{v.vehicleNameOrModel}</td><td>{v.plateNumber || '—'}</td><td>{v.brand || '—'}</td>
                  <td>{v.registrationExpiryDate ? new Date(v.registrationExpiryDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td>{v.insuranceExpiryDate ? new Date(v.insuranceExpiryDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td>{v.periodicInspectionExpiryDate ? new Date(v.periodicInspectionExpiryDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td><StatusBadge status={v.status} /></td>
                  <td><div style={{ display: 'flex', gap: 4 }}><button className="btn btn-sm btn-outline" onClick={() => openEdit(v)}><HiPencil /></button><button className="btn btn-sm btn-danger" onClick={() => setDeleteId(v.id)}><HiTrash /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل المركبة' : 'إضافة مركبة'}>
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الاسم/الموديل *</label><input className="form-control" value={form.vehicleNameOrModel} onChange={(e) => setForm({ ...form, vehicleNameOrModel: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">رقم اللوحة</label><input className="form-control" value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الماركة</label><input className="form-control" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">السنة</label><input type="number" className="form-control" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">انتهاء الاستمارة</label><input type="date" className="form-control" value={form.registrationExpiryDate} onChange={(e) => setForm({ ...form, registrationExpiryDate: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">انتهاء التأمين</label><input type="date" className="form-control" value={form.insuranceExpiryDate} onChange={(e) => setForm({ ...form, insuranceExpiryDate: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الفحص الدوري</label><input type="date" className="form-control" value={form.periodicInspectionExpiryDate} onChange={(e) => setForm({ ...form, periodicInspectionExpiryDate: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">الحالة</label><select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">فعال</option><option value="inactive">غير فعال</option><option value="maintenance">صيانة</option></select></div>
          </div>
          <div className="form-group"><label className="form-label">ملاحظات</label><textarea className="form-control" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 8 }}><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري...' : 'حفظ'}</button><button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button></div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد؟" />
    </div>
  );
}

