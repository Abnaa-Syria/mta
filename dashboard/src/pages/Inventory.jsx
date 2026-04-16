import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import InventoryService from '../services/inventory.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', categoryId: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', quantity: 0, minStock: '', unit: '', categoryId: '', notes: '', status: 'available' });
  const [catForm, setCatForm] = useState({ name: '', notes: '' });
  const [editingCat, setEditingCat] = useState(null);

  useEffect(() => { load(); loadCategories(); }, [filters.page, filters.categoryId]);

  const load = async () => { setLoading(true); try { const { data: res } = await InventoryService.listItems({ ...filters, limit: 10 }); setItems(res.data); setMeta(res.meta); } catch { /* */ } finally { setLoading(false); } };
  const loadCategories = async () => { try { const { data: res } = await InventoryService.listCategories(); setCategories(res.data); } catch { /* */ } };
  const handleSearch = (e) => { e.preventDefault(); setFilters({ ...filters, page: 1 }); load(); };

  const openCreate = () => { setEditing(null); setForm({ name: '', quantity: 0, minStock: '', unit: '', categoryId: categories[0]?.id || '', notes: '', status: 'available' }); setModalOpen(true); };
  const openEdit = (item) => { setEditing(item); setForm({ name: item.name, quantity: item.quantity, minStock: item.minStock || '', unit: item.unit || '', categoryId: item.categoryId, notes: item.notes || '', status: item.status }); setModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const data = { ...form, quantity: parseInt(form.quantity), minStock: form.minStock ? parseInt(form.minStock) : null, categoryId: parseInt(form.categoryId) };
      if (editing) { await InventoryService.updateItem(editing.id, data); toast.success('تم التحديث'); }
      else { await InventoryService.createItem(data); toast.success('تم الإنشاء'); }
      setModalOpen(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'خطأ'); } finally { setSaving(false); }
  };

  const handleDelete = async () => { try { await InventoryService.deleteItem(deleteId); toast.success('تم'); setDeleteId(null); load(); } catch { toast.error('فشل'); } };

  const handleSaveCat = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editingCat) { await InventoryService.updateCategory(editingCat.id, catForm); toast.success('تم التحديث'); }
      else { await InventoryService.createCategory(catForm); toast.success('تم الإنشاء'); }
      setCatModalOpen(false); loadCategories();
    } catch (err) { toast.error(err.response?.data?.message || 'خطأ'); } finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-header"><h1 className="page-title">إدارة المخزون</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline" onClick={() => { setEditingCat(null); setCatForm({ name: '', notes: '' }); setCatModalOpen(true); }}><HiPlus /> تصنيف جديد</button>
          <button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة صنف</button>
        </div>
      </div>
      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}><input className="form-control" placeholder="بحث..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /><button type="submit" className="btn btn-primary btn-icon"><HiSearch /></button></form>
        <select className="form-control" value={filters.categoryId} onChange={(e) => setFilters({ ...filters, categoryId: e.target.value, page: 1 })}><option value="">جميع التصنيفات</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </div>
      {loading ? <LoadingSpinner /> : items.length === 0 ? <EmptyState message="لا توجد أصناف" /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>الصنف</th><th>الكمية</th><th>الحد الأدنى</th><th>الوحدة</th><th>التصنيف</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td><td>{item.quantity}</td><td>{item.minStock ?? '—'}</td><td>{item.unit || '—'}</td>
                  <td>{item.category?.name || '—'}</td><td><StatusBadge status={item.status} /></td>
                  <td><div style={{ display: 'flex', gap: 4 }}><button className="btn btn-sm btn-outline" onClick={() => openEdit(item)}><HiPencil /></button><button className="btn btn-sm btn-danger" onClick={() => setDeleteId(item.id)}><HiTrash /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}

      {/* Item Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل الصنف' : 'إضافة صنف'}>
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">اسم الصنف *</label><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">التصنيف *</label><select className="form-control" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required><option value="">اختر</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الكمية</label><input type="number" className="form-control" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">الحد الأدنى</label><input type="number" className="form-control" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">الوحدة</label><input className="form-control" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="قطعة، كرتون..." /></div>
            <div className="form-group"><label className="form-label">الحالة</label><select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="available">متاح</option><option value="unavailable">غير متاح</option></select></div>
          </div>
          <div className="form-group"><label className="form-label">ملاحظات</label><textarea className="form-control" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 8 }}><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري...' : 'حفظ'}</button><button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button></div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} title={editingCat ? 'تعديل التصنيف' : 'تصنيف جديد'} maxWidth="400px">
        <form onSubmit={handleSaveCat}>
          <div className="form-group"><label className="form-label">اسم التصنيف *</label><input className="form-control" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required /></div>
          <div className="form-group"><label className="form-label">ملاحظات</label><textarea className="form-control" value={catForm.notes} onChange={(e) => setCatForm({ ...catForm, notes: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 8 }}><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري...' : 'حفظ'}</button><button type="button" className="btn btn-outline" onClick={() => setCatModalOpen(false)}>إلغاء</button></div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد؟" />
    </div>
  );
}

