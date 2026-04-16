const statusConfig = {
  active: { label: 'فعال', className: 'badge-success' },
  inactive: { label: 'غير فعال', className: 'badge-secondary' },
  suspended: { label: 'معلق', className: 'badge-danger' },
  pending: { label: 'قيد الانتظار', className: 'badge-warning' },
  in_progress: { label: 'قيد التنفيذ', className: 'badge-info' },
  completed: { label: 'مكتمل', className: 'badge-success' },
  cancelled: { label: 'ملغي', className: 'badge-danger' },
  scheduled: { label: 'مجدول', className: 'badge-info' },
  postponed: { label: 'مؤجل', className: 'badge-warning' },
  maintenance: { label: 'صيانة', className: 'badge-warning' },
  available: { label: 'متاح', className: 'badge-success' },
  unavailable: { label: 'غير متاح', className: 'badge-secondary' },
  transfer: { label: 'تحويل', className: 'badge-info' },
  expense: { label: 'مصروف', className: 'badge-danger' },
  custody: { label: 'عهدة', className: 'badge-warning' },
  low: { label: 'منخفض', className: 'badge-success' },
  medium: { label: 'متوسط', className: 'badge-warning' },
  high: { label: 'عالي', className: 'badge-danger' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || { label: status, className: 'badge-secondary' };
  return <span className={`badge ${config.className}`}>{config.label}</span>;
}

