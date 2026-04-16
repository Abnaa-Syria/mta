import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import TasksService from '../services/tasks.service';
import UsersService from '../services/users.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', assignedToId: '', status: 'pending', priority: 'medium', dueDate: '', notes: '' });

  useEffect(() => { loadTasks(); }, [filters.page, filters.status, filters.priority]);
  useEffect(() => { loadUsers(); }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const { data: res } = await TasksService.list({ ...filters, limit: 10 });
      setTasks(res.data);
      setMeta(res.meta);
    } catch { /* */ } finally { setLoading(false); }
  };

  const loadUsers = async () => {
    try { const { data: res } = await UsersService.list({ limit: 100 }); setUsers(res.data); } catch { /* */ }
  };

  const handleSearch = (e) => { e.preventDefault(); setFilters({ ...filters, page: 1 }); loadTasks(); };

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', description: '', assignedToId: '', status: 'pending', priority: 'medium', dueDate: '', notes: '' });
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({
      title: task.title, description: task.description || '', assignedToId: task.assignedToId || '',
      status: task.status, priority: task.priority, dueDate: task.dueDate ? task.dueDate.split('T')[0] : '', notes: task.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...form, assignedToId: form.assignedToId ? parseInt(form.assignedToId) : null, dueDate: form.dueDate || null };
      if (editing) {
        await TasksService.update(editing.id, data);
        toast.success('تم تحديث المهمة بنجاح');
      } else {
        await TasksService.create(data);
        toast.success('تم إنشاء المهمة بنجاح');
      }
      setModalOpen(false);
      loadTasks();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await TasksService.remove(deleteId); toast.success('تم حذف المهمة'); setDeleteId(null); loadTasks(); }
    catch (err) { toast.error(err.response?.data?.message || 'فشل الحذف'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">إدارة المهام</h1>
        <button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة مهمة</button>
      </div>

      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <input className="form-control" placeholder="بحث..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <button type="submit" className="btn btn-primary btn-icon"><HiSearch /></button>
        </form>
        <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">جميع الحالات</option>
          <option value="pending">قيد الانتظار</option>
          <option value="in_progress">قيد التنفيذ</option>
          <option value="completed">مكتمل</option>
          <option value="cancelled">ملغي</option>
        </select>
        <select className="form-control" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}>
          <option value="">جميع الأولويات</option>
          <option value="low">منخفض</option>
          <option value="medium">متوسط</option>
          <option value="high">عالي</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : tasks.length === 0 ? <EmptyState message="لا توجد مهام" /> : (
        <div className="table-container">
          <table>
            <thead><tr><th>#</th><th>العنوان</th><th>المسند إليه</th><th>الحالة</th><th>الأولوية</th><th>تاريخ الاستحقاق</th><th>إجراءات</th></tr></thead>
            <tbody>
              {tasks.map((t, i) => (
                <tr key={t.id}>
                  <td>{i + 1}</td>
                  <td>{t.title}</td>
                  <td>{t.assignedTo?.fullName || '—'}</td>
                  <td><StatusBadge status={t.status} /></td>
                  <td><StatusBadge status={t.priority} /></td>
                  <td>{t.dueDate ? new Date(t.dueDate).toLocaleDateString('ar-SA') : '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(t)}><HiPencil /></button>
                      <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(t.id)}><HiTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل المهمة' : 'إضافة مهمة'}>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">العنوان *</label>
            <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">الوصف</label>
            <textarea className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">المسند إليه</label>
              <select className="form-control" value={form.assignedToId} onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}>
                <option value="">— غير محدد —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.fullName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">تاريخ الاستحقاق</label>
              <input type="date" className="form-control" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">الحالة</label>
              <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="pending">قيد الانتظار</option>
                <option value="in_progress">قيد التنفيذ</option>
                <option value="completed">مكتمل</option>
                <option value="cancelled">ملغي</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">الأولوية</label>
              <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">منخفض</option>
                <option value="medium">متوسط</option>
                <option value="high">عالي</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">ملاحظات</label>
            <textarea className="form-control" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد من حذف هذه المهمة؟" />
    </div>
  );
}

