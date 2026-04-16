import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import UsersService from '../services/users.service';
import RolesService from '../services/roles.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', roleId: '', status: 'active' });

  useEffect(() => { loadUsers(); }, [filters.page, filters.status]);
  useEffect(() => { loadRoles(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data: res } = await UsersService.list({ ...filters, limit: 10 });
      setUsers(res.data);
      setMeta(res.meta);
    } catch { /* handled */ } finally { setLoading(false); }
  };

  const loadRoles = async () => {
    try { const { data: res } = await RolesService.list(); setRoles(res.data); } catch { /* */ }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, page: 1 });
    loadUsers();
  };

  const openCreate = () => {
    setEditingUser(null);
    setForm({ fullName: '', email: '', phone: '', password: '', roleId: roles[0]?.id || '', status: 'active' });
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({ fullName: user.fullName, email: user.email, phone: user.phone || '', password: '', roleId: user.roleId, status: user.status });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingUser) {
        const data = { ...form };
        if (!data.password) delete data.password;
        await UsersService.update(editingUser.id, data);
        toast.success('تم تحديث المستخدم بنجاح');
      } else {
        await UsersService.create(form);
        toast.success('تم إنشاء المستخدم بنجاح');
      }
      setModalOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await UsersService.remove(deleteId);
      toast.success('تم حذف المستخدم');
      setDeleteId(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل الحذف');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">إدارة المستخدمين</h1>
        <button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة مستخدم</button>
      </div>

      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <input className="form-control" placeholder="بحث..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <button type="submit" className="btn btn-primary btn-icon"><HiSearch /></button>
        </form>
        <select className="form-control" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">جميع الحالات</option>
          <option value="active">فعال</option>
          <option value="inactive">غير فعال</option>
          <option value="suspended">معلق</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : users.length === 0 ? <EmptyState message="لا يوجد مستخدمين" /> : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>الاسم</th>
                <th>البريد</th>
                <th>الهاتف</th>
                <th>الدور</th>
                <th>الحالة</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id}>
                  <td>{i + 1}</td>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td>{u.role?.nameAr || u.role?.name}</td>
                  <td><StatusBadge status={u.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(u)}><HiPencil /></button>
                      <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(u.id)}><HiTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={(p) => setFilters({ ...filters, page: p })} />
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingUser ? 'تعديل المستخدم' : 'إضافة مستخدم'}>
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">الاسم الكامل *</label>
              <input className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">البريد الإلكتروني *</label>
              <input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">الهاتف</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">كلمة المرور {editingUser ? '' : '*'}</label>
              <input className="form-control" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editingUser} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">الدور *</label>
              <select className="form-control" value={form.roleId} onChange={(e) => setForm({ ...form, roleId: parseInt(e.target.value) })} required>
                <option value="">اختر الدور</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.nameAr || r.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">الحالة</label>
              <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">فعال</option>
                <option value="inactive">غير فعال</option>
                <option value="suspended">معلق</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد من حذف هذا المستخدم؟" />
    </div>
  );
}

