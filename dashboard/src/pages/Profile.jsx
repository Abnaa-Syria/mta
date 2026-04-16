import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import ProfileService from '../services/profile.service';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Profile() {
  const { user, fetchProfile } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => {
    if (user) setForm({ fullName: user.fullName || '', phone: user.phone || '' });
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await ProfileService.update(form);
      toast.success('تم تحديث الملف الشخصي');
      fetchProfile();
    } catch (err) { toast.error(err.response?.data?.message || 'خطأ'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('كلمة المرور غير متطابقة');
    }
    setLoading(true);
    try {
      await ProfileService.changePassword(passwordForm);
      toast.success('تم تغيير كلمة المرور');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'خطأ'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header"><h1 className="page-title">الملف الشخصي</h1></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">معلومات الحساب</h3></div>
          <form onSubmit={handleUpdateProfile}>
            <div className="form-group"><label className="form-label">الاسم الكامل</label><input className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">البريد الإلكتروني</label><input className="form-control" value={user?.email || ''} disabled /></div>
            <div className="form-group"><label className="form-label">الهاتف</label><input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">الدور</label><input className="form-control" value={user?.role?.nameAr || user?.roleName || ''} disabled /></div>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'جاري...' : 'حفظ التعديلات'}</button>
          </form>
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">تغيير كلمة المرور</h3></div>
          <form onSubmit={handleChangePassword}>
            <div className="form-group"><label className="form-label">كلمة المرور الحالية</label><input type="password" className="form-control" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">كلمة المرور الجديدة</label><input type="password" className="form-control" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required /></div>
            <div className="form-group"><label className="form-label">تأكيد كلمة المرور</label><input type="password" className="form-control" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required /></div>
            <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'جاري...' : 'تغيير كلمة المرور'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}

