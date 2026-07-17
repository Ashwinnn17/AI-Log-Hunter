/* ===================================================
   LoadingSpinner Component
   =================================================== */
import './LoadingSpinner.css';

export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  return (
    <div className="loading-spinner-container">
      <div className={`loading-spinner ${size}`} />
      {text && <span className="loading-spinner-text">{text}</span>}
    </div>
  );
}
