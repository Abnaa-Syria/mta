import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import SettingsService from '../services/settings.service';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Settings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const { data: res } = await SettingsService.getAll(); setSettings(res.data); }
    catch { /* */ } finally { setLoading(false); }
  };

  const handleUpdate = (group, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [group]: prev[group].map((s) => s.key === key ? { ...s, value } : s),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const allSettings = Object.values(settings).flat().map((s) => ({ key: s.key, value: s.value }));
      await SettingsService.updateBulk(allSettings);
      toast.success('تم حفظ الإعدادات');
    } catch { toast.error('فشل الحفظ'); }
    finally { setSaving(false); }
  };

  const groupLabels = { general: 'عام', alerts: 'التنبيهات', system: 'النظام' };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">الإعدادات</h1>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</button>
      </div>
      {Object.entries(settings).map(([group, items]) => (
        <div key={group} className="card" style={{ marginBottom: 16 }}>
          <div className="card-header"><h3 className="card-title">{groupLabels[group] || group}</h3></div>
          {items.map((s) => (
            <div key={s.key} className="form-group">
              <label className="form-label">{s.key}</label>
              <input className="form-control" value={s.value || ''} onChange={(e) => handleUpdate(group, s.key, e.target.value)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

