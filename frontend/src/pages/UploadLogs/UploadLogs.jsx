/* ===================================================
   UploadLogs / Data Import Page
   Complete upload pipeline: select → upload → summary → sample events
   =================================================== */
import { useRef, useState } from 'react';
import {
  HiOutlineCloudArrowUp,
  HiOutlineDocumentText,
  HiOutlineArrowUpTray,
  HiOutlineXMark,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineTableCells,
  HiOutlineArrowPath,
} from 'react-icons/hi2';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { useUpload } from '../../hooks/useUpload';
import './UploadLogs.css';

/**
 * Format file size from bytes to a human-readable string.
 */
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadLogs() {
  const {
    selectedFile,
    uploading,
    uploadProgress,
    uploadResult,
    error,
    selectFile,
    handleUpload,
    resetUpload,
  } = useUpload();

  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  /* ---- Drag & Drop handlers ---- */
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) selectFile(file);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) selectFile(file);
    // Reset the input value so the same file can be selected again
    e.target.value = '';
  };

  const handleRemoveFile = () => {
    selectFile(null);
  };

  /* ---- Render helpers ---- */
  const showDropzone = !selectedFile && !uploading && !uploadResult;
  const showSelectedFile = selectedFile && !uploading && !uploadResult;
  const showProgress = uploading;
  const showResult = uploadResult && !uploading;

  return (
    <div className="upload-page">
      <h1>Data Import</h1>
      <p className="upload-page-subtitle">
        Upload Windows Event Log and Sysmon log files (.json) for automated parsing and analysis.
      </p>

      {/* ---- Error Message ---- */}
      {error && (
        <div className="upload-message error">
          <HiOutlineExclamationTriangle className="upload-message-icon" />
          <div>
            <strong>Upload Failed</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* ---- Drag-and-Drop Upload Area ---- */}
      {showDropzone && (
        <div
          className={`upload-dropzone ${dragOver ? 'dragover' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="upload-dropzone-icon">
            <HiOutlineCloudArrowUp />
          </div>
          <div className="upload-dropzone-title">
            {dragOver ? 'Drop your file here' : 'Drag & drop your log file'}
          </div>
          <p className="upload-dropzone-subtitle">
            or click to browse files from your computer
          </p>
          <button
            className="upload-browse-btn"
            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
          >
            Browse Files
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".json"
            hidden
          />
          <div className="upload-formats">
            <span className="upload-format-badge">.json — JSON Log File</span>
          </div>
        </div>
      )}

      {/* ---- Selected File Bar ---- */}
      {showSelectedFile && (
        <div className="upload-selected-file">
          <div className="upload-selected-info">
            <HiOutlineDocumentText className="upload-selected-icon" />
            <div>
              <div className="upload-selected-name">{selectedFile.name}</div>
              <div className="upload-selected-size">{formatFileSize(selectedFile.size)}</div>
            </div>
          </div>
          <div className="upload-selected-actions">
            <button className="upload-submit-btn" onClick={handleUpload}>
              <HiOutlineArrowUpTray /> Upload & Analyze
            </button>
            <button
              className="upload-remove-btn"
              onClick={handleRemoveFile}
              title="Remove file"
            >
              <HiOutlineXMark />
            </button>
          </div>
        </div>
      )}

      {/* ---- Upload Progress ---- */}
      {showProgress && (
        <div className="upload-progress">
          <div className="upload-progress-text">
            <span>Uploading and analyzing file...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="upload-progress-bar-bg">
            <div className="upload-progress-bar" style={{ width: `${uploadProgress}%` }} />
          </div>
          <LoadingSpinner text="Processing log events..." />
        </div>
      )}

      {/* ---- Success Message ---- */}
      {showResult && (
        <>
          <div className="upload-message success">
            <HiOutlineCheckCircle className="upload-message-icon" />
            <div>
              <strong>Import Successful</strong>
              <p>
                {uploadResult.events_imported.toLocaleString()} events were imported from{' '}
                <strong>{uploadResult.filename}</strong>.
              </p>
            </div>
          </div>

          {/* ---- Import Summary Panel ---- */}
          <div className="import-summary">
            <h2><HiOutlineCheckCircle /> Import Summary</h2>
            <div className="import-summary-grid">
              <div className="import-summary-item">
                <div className="import-summary-label">Filename</div>
                <div className="import-summary-value">{uploadResult.filename}</div>
              </div>
              <div className="import-summary-item">
                <div className="import-summary-label">Detected Log Type</div>
                <div className="import-summary-value highlight">{uploadResult.log_type}</div>
              </div>
              <div className="import-summary-item">
                <div className="import-summary-label">Events Imported</div>
                <div className="import-summary-value">{uploadResult.events_imported.toLocaleString()}</div>
              </div>
              <div className="import-summary-item">
                <div className="import-summary-label">Events Indexed</div>
                <div className="import-summary-value">{uploadResult.events_indexed?.toLocaleString()}</div>
              </div>
              <div className="import-summary-item">
                <div className="import-summary-label">Index Name</div>
                <div className="import-summary-value highlight">{uploadResult.index_name}</div>
              </div>
              <div className="import-summary-item">
                <div className="import-summary-label">Status</div>
                <div className="import-summary-value highlight">{uploadResult.status}</div>
              </div>
            </div>
          </div>

          {/* ---- Sample Events Table ---- */}
          {uploadResult.sample_events && uploadResult.sample_events.length > 0 && (
            <div className="sample-events">
              <h2><HiOutlineTableCells /> Sample Events (First 5)</h2>
              <table className="sample-events-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Event ID</th>
                    <th>Computer</th>
                    <th>Username</th>
                    <th>Process Name</th>
                  </tr>
                </thead>
                <tbody>
                  {uploadResult.sample_events.map((event, index) => (
                    <tr key={index}>
                      <td>{event.timestamp || '—'}</td>
                      <td>
                        {event.event_id != null ? (
                          <span className="event-id-badge">{event.event_id}</span>
                        ) : '—'}
                      </td>
                      <td>{event.computer || '—'}</td>
                      <td>{event.username || '—'}</td>
                      <td>{event.process_name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ---- Upload Another File Button ---- */}
          <button className="upload-new-btn" onClick={resetUpload}>
            <HiOutlineArrowPath /> Upload Another File
          </button>
        </>
      )}
    </div>
  );
}
