import Modal from './Modal';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title = 'تأكيد', message = 'هل أنت متأكد؟', loading = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="400px">
      <div className="confirm-dialog">
        <p>{message}</p>
        <div className="btn-group">
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'جاري...' : 'تأكيد'}
          </button>
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>
            إلغاء
          </button>
        </div>
      </div>
    </Modal>
  );
}

