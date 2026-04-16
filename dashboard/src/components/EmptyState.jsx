import { HiOutlineInbox } from 'react-icons/hi';

export default function EmptyState({ message = 'لا توجد بيانات', action }) {
  return (
    <div className="empty-state">
      <HiOutlineInbox size={60} />
      <p>{message}</p>
      {action}
    </div>
  );
}

