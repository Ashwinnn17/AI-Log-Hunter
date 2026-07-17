/* ReportCard Component */
import {
  HiOutlineEye,
  HiOutlineArrowDownTray,
  HiOutlineCodeBracket,
  HiOutlineTableCells,
  HiOutlineCalendarDays,
} from 'react-icons/hi2';
import { formatDate } from '../../utils/formatDate';
import './ReportCard.css';

export default function ReportCard({
  report,
  onPreview,
  onDownloadPDF,
  onExportJSON,
  onExportCSV,
  delay = 0,
}) {
  return (
    <div className="report-card" style={{ animationDelay: `${delay}s` }}>
      <div className="report-card-header">
        <span className="report-card-title">{report.title}</span>
        <span className="report-card-type">{report.type}</span>
      </div>
      <p className="report-card-description">{report.description}</p>
      <div className="report-card-meta">
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <HiOutlineCalendarDays /> {formatDate(report.createdAt)}
        </span>
        <span className={`badge ${report.status === 'Completed' ? 'badge-success' : 'badge-warning'}`}>
          {report.status}
        </span>
      </div>
      <div className="report-card-actions">
        <button className="report-action-btn primary" onClick={() => onPreview?.(report.id)}>
          <HiOutlineEye /> Preview
        </button>
        <button className="report-action-btn" onClick={() => onDownloadPDF?.(report.id)}>
          <HiOutlineArrowDownTray /> Download PDF
        </button>
        <button className="report-action-btn" onClick={() => onExportJSON?.(report.id)}>
          <HiOutlineCodeBracket /> Export JSON
        </button>
        <button className="report-action-btn" onClick={() => onExportCSV?.(report.id)}>
          <HiOutlineTableCells /> Export CSV
        </button>
      </div>
    </div>
  );
}
