/* IOCCard Component — Indicator of Compromise card with copy-to-clipboard */
import { useState } from 'react';
import { HiOutlineClipboardDocument, HiOutlineCheck } from 'react-icons/hi2';
import { getSeverityBadgeClass } from '../../utils/severityColors';
import './IOCCard.css';

export default function IOCCard({ ioc, delay = 0 }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ioc.value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea');
      el.value = ioc.value;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="ioc-card" style={{ animationDelay: `${delay}s` }}>
      <div className="ioc-card-info">
        <div className="ioc-card-value">{ioc.value}</div>
        <div className="ioc-card-context">{ioc.context}</div>
      </div>
      <div className="ioc-card-actions">
        <span className={`badge ${getSeverityBadgeClass(ioc.severity)}`}>{ioc.severity}</span>
        <button
          className={`ioc-copy-btn ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          title={copied ? 'Copied!' : 'Copy to clipboard'}
          aria-label="Copy to clipboard"
        >
          {copied ? <HiOutlineCheck /> : <HiOutlineClipboardDocument />}
        </button>
      </div>
    </div>
  );
}
