/* EmptyState Component */
import { HiOutlineInboxStack } from 'react-icons/hi2';
import './EmptyState.css';

export default function EmptyState({
  icon: Icon = HiOutlineInboxStack,
  title = 'No data found',
  description = 'There are no items to display at this time.',
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon"><Icon /></div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-description">{description}</p>
    </div>
  );
}
