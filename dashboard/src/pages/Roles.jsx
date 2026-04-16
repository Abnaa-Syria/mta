import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiPlus, HiPencil, HiTrash } from 'react-icons/hi';
import RolesService from '../services/roles.service';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', nameAr: '', description: '', permissionIds: [] });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([RolesService.list(), RolesService.listPermissions()]);
      setRoles(rolesRes.data.data);
      setPermissions(permsRes.data.data);
    } catch { /* */ } finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', nameAr: '', description: '', permissionIds: [] });
    setModalOpen(true);
  };

  const openEdit = (role) => {
    setEditing(role);
    setForm({
      name: role.name,
      nameAr: role.nameAr || '',
      description: role.description || '',
      permissionIds: role.permissions?.map((rp) => rp.permission?.id || rp.permissionId) || [],
    });
    setModalOpen(true);
  };

  const togglePermission = (id) => {
    setForm((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(id) ? prev.permissionIds.filter((p) => p !== id) : [...prev.permissionIds, id],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await RolesService.update(editing.id, form);
        toast.success('تم تحديث الدور بنجاح');
      } else {
        await RolesService.create(form);
        toast.success('تم إنشاء الدور بنجاح');
      }
      setModalOpen(false);
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await RolesService.remove(deleteId);
      toast.success('تم حذف الدور');
      setDeleteId(null);
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || 'فشل الحذف'); }
  };

  // Group permissions by module
  const groupedPerms = permissions.reduce((acc, p) => {
    if (!acc[p.module]) acc[p.module] = [];
    acc[p.module].push(p);
    return acc;
  }, {});

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">الأدوار والصلاحيات</h1>
        <button className="btn btn-primary" onClick={openCreate}><HiPlus /> إضافة دور</button>
      </div>

      {roles.length === 0 ? <EmptyState message="لا توجد أدوار" /> : (
        <div className="stats-grid">
          {roles.map((role) => (
            <div key={role.id} className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{role.nameAr || role.name}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{role.description}</p>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-sm btn-outline" onClick={() => openEdit(role)}><HiPencil /></button>
                  {!role.isSystem && <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(role.id)}><HiTrash /></button>}
                </div>
              </div>
              <p style={{ fontSize: '0.85rem' }}>الصلاحيات: {role.permissions?.length || 0}</p>
              <p style={{ fontSize: '0.85rem' }}>المستخدمين: {role._count?.users || 0}</p>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل الدور' : 'إضافة دور'} maxWidth="700px">
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">اسم الدور (إنجليزي) *</label>
              <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">اسم الدور (عربي)</label>
              <input className="form-control" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">الوصف</label>
            <input className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">الصلاحيات</label>
            {Object.entries(groupedPerms).map(([module, perms]) => (
              <div key={module} style={{ marginBottom: 12 }}>
                <strong style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>{module}</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  {perms.map((p) => (
                    <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={form.permissionIds.includes(p.id)} onChange={() => togglePermission(p.id)} />
                      {p.nameAr || p.key}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>إلغاء</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} message="هل أنت متأكد من حذف هذا الدور؟" />
    </div>
  );
}

