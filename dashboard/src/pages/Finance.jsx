import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSearch, HiCurrencyDollar } from 'react-icons/hi';
import FinanceService from '../services/finance.service';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

export default function Finance() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', type: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ type: 'transfer', amount: '', transactionDate: '', category: '', sourceOrDestination: '', notes: '' });

  useEffect(() => { load(); loadSummary(); }, [filters.page, filters.type]);

  const load = async () => {
    setLoading(true);
    try { const { data: res } = await FinanceService.list({ ...filters, limit: 10 }); setItems(res.data); setMeta(res.meta); }
    catch { /* */ } finally { setLoading(false); }
  };
  const loadSummary = async () => { try { const { data: res } = await FinanceService.summary(); setSummary(res.data); } catch { /* */ } };

  const handleSearch = (e) => { e.preventDefault(); setFilters({ ...filters, page: 1 }); load(); };
  const openCreate = () => { setEditing(null); setForm({ type: 'transfer', amount: '', transactionDate: '', category: '', sourceOrDestination: '', notes: '' }); setModalOpen(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({ type: item.type, amount: item.amount, transactionDate: item.transactionDate?.split('T')[0] || '', category: item.category || '', sourceOrDestination: item.sourceOrDestination || '', notes: item.notes || '' });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const data = { ...form, amount: parseFloat(form.amount) };
      if (editing) { await FinanceService.update(editing.id, data); toast.success('تم التحديث'); }
      else { await FinanceService.create(data); toast.success('تم الإنشاء'); }
      setModalOpen(false); load(); loadSummary();
    } catch (err) { toast.error(err.response?.data?.message || 'خطأ'); } finally { setSaving(false); }
  };

  const handleDelete = async () => { try { await FinanceService.remove(deleteId); toast.success('تم'); setDeleteId(null); load(); loadSummary(); } catch { toast.error('فشل'); } };

  return (
    <div>
      <div className="page-header"><h1 className="page-title">الإدارة المالية</h1><button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة معاملة</button></div>
      {summary && (
        <div className="stats-grid">
          <StatCard icon={<HiCurrencyDollar />} label="التحويلات" value={summary.totalTransfers?.toLocaleString()} color="primary" />
          <StatCard icon={<HiCurrencyDollar />} label="المصروفات" value={summary.totalExpenses?.toLocaleString()} color="danger" />
          <StatCard icon={<HiCurrencyDollar />} label="المتبقي" value={summary.remaining?.toLocaleString()} color="success" />
          <StatCard icon={<HiCurrencyDollar />} label="العهدة" value={summary.totalCustody?.toLocaleString()} color="warning" />
        </div>
      )}
      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}><input className="form-control" placeholder="بحث..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /><button type="submit" className="btn btn-primary btn-icon"><HiSearch /></button></form>
        <select className="form-control" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })}><option value="">جميع الأنواع</option><option value="transfer">تحويل</option><option value="expense">مصروف</option><option value="custody">عهدة</option></select>
      </div>
      {loading ? <LoadingSpinner /> : items.length === 0 ? <EmptyState message="لا توجد معاملات" /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>النوع</th><th>المبلغ</th><th>التاريخ</th><th>التصنيف</th><th>المصدر/الجهة</th><th>إجراءات</th></tr></thead>
            <tbody>
              {items.map((t) => (
                <tr key={t.id}>
                  <td><StatusBadge status={t.type} /></td>
                  <td style={{ fontWeight: 700 }}>{Number(t.amount).toLocaleString()} ر.س</td>
                  <td>{t.transactionDate ? new Date(t.transactionDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td>{t.category || '—'}</td><td>{t.sourceOrDestination || '—'}</td>
                  <td><div style={{ display: 'flex', gap: 4 }}><button className="btn btn-sm btn-outline" onClick={() => openEdit(t)}><HiPencil /></button><button className="btn btn-sm btn-danger" onClick={() => setDeleteId(t.id)}><HiTrash /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل المعاملة' : 'إضافة معاملة'}>
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group"><label className="form-label">النوع *</label><select className="form-control" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="transfer">تحويل</option><option value="expense">مصروف</option><option value="custody">عهدة</option></select></div>
            <div className="form-group"><label className="form-label">المبلغ *</label><input type="number" step="0.01" className="form-control" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">التاريخ *</label><input type="date" className="form-control" value={form.transactionDate} onChange={(e) => setForm({ ...form, transactionDate: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">التصنيف</label><input className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
          </div>
          <div className="form-group"><label className="form-label">المصدر/الجهة</label><input className="form-control" value={form.sourceOrDestination} onChange={(e) => setForm({ ...form, sourceOrDestination: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">ملاحظات</label><textarea className="form-control" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 8 }}><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري...' : 'حفظ'}</button><button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button></div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد؟" />
    </div>
  );
}

