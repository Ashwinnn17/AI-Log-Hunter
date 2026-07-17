/* UploadCard Component — displays an uploaded file with metadata and status */
import { HiOutlineDocumentText } from 'react-icons/hi2';
import { timeAgo } from '../../utils/formatDate';
import './UploadCard.css';

export default function UploadCard({ file, delay = 0 }) {
  const statusClass =
    file.status === 'Processed' ? 'badge-success' :
    file.status === 'Processing' ? 'badge-warning' :
    'badge-critical';

  return (
    <div className="upload-card" style={{ animationDelay: `${delay}s` }}>
      <div className="upload-card-icon">
        <HiOutlineDocumentText />
      </div>
      <div className="upload-card-content">
        <div className="upload-card-name">{file.name}</div>
        <div className="upload-card-meta">
          <span>{file.size}</span>
          <span>{file.format}</span>
          <span>{timeAgo(file.uploadedAt)}</span>
          {file.events && <span>{file.events.toLocaleString()} events</span>}
        </div>
      </div>
      <div className="upload-card-status">
        <span className={`badge ${statusClass}`}>{file.status}</span>
      </div>
    </div>
  );
}
