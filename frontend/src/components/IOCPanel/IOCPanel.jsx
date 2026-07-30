/**
 * IOCPanel Component
 * Displays extracted Indicators of Compromise grouped by category.
 * Each non-empty category is shown as a collapsible section.
 * Individual IOC values have copy-to-clipboard support.
 */
import { useState } from 'react';
import {
  HiOutlineBugAnt,
  HiOutlineExclamationTriangle,
  HiOutlineClipboardDocument,
  HiOutlineCheck,
} from 'react-icons/hi2';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import './IOCPanel.css';

// ── Category metadata ──────────────────────────────────────────────────────
const CATEGORIES = [
  { key: 'executables',   label: 'Executables',       color: 'cat-red'    },
  { key: 'ip_addresses',  label: 'IP Addresses',       color: 'cat-orange' },
  { key: 'domains',       label: 'Domains',            color: 'cat-yellow' },
  { key: 'urls',          label: 'URLs',               color: 'cat-blue'   },
  { key: 'hashes',        label: 'Hashes',             color: 'cat-purple' },
  { key: 'registry_keys', label: 'Registry Keys',      color: 'cat-teal'   },
  { key: 'file_paths',    label: 'File Paths',         color: 'cat-gray'   },
];

// ── Copy button (single IOC value) ─────────────────────────────────────────
function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const el = document.createElement('textarea');
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      className={`ioc-copy-btn ${copied ? 'copied' : ''}`}
      onClick={handleCopy}
      title={copied ? 'Copied!' : 'Copy'}
      aria-label="Copy IOC value"
    >
      {copied ? <HiOutlineCheck /> : <HiOutlineClipboardDocument />}
    </button>
  );
}

// ── Category section ────────────────────────────────────────────────────────
function CategorySection({ label, color, values }) {
  if (!values || values.length === 0) return null;

  return (
    <div className="ioc-category">
      <div className="ioc-category-header">
        <span className={`ioc-category-dot ${color}`} />
        <span className="ioc-category-label">{label}</span>
        <span className="ioc-category-count">{values.length}</span>
      </div>
      <div className="ioc-category-items">
        {values.map((v) => (
          <div key={v} className="ioc-item">
            <span className="ioc-value">{v}</span>
            <CopyButton value={v} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main panel ──────────────────────────────────────────────────────────────
export default function IOCPanel({ events, iocs, loading, error, extracted, onExtract, onReset }) {
  const hasAny = iocs && CATEGORIES.some(({ key }) => iocs[key]?.length > 0);

  return (
    <div className="ioc-panel">
      {/* Header */}
      <div className="ioc-panel-header">
        <span className="ioc-panel-title">
          <HiOutlineBugAnt /> IOC Extraction
        </span>
        <div className="ioc-panel-actions">
          {extracted && (
            <button className="btn-ioc-reset" onClick={onReset} disabled={loading}>
              Clear
            </button>
          )}
          <button
            className="btn-ioc-extract"
            onClick={() => onExtract(events)}
            disabled={loading || !events || events.length === 0}
          >
            {loading ? 'Extracting…' : 'Extract IOCs'}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="ioc-loading">
          <LoadingSpinner text="Extracting indicators of compromise…" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="ioc-error">
          <HiOutlineExclamationTriangle />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {!loading && !error && extracted && (
        hasAny ? (
          <div className="ioc-categories">
            {CATEGORIES.map(({ key, label, color }) => (
              <CategorySection
                key={key}
                label={label}
                color={color}
                values={iocs[key]}
              />
            ))}
          </div>
        ) : (
          <div className="ioc-empty">
            <p>No indicators of compromise could be identified from these events.</p>
          </div>
        )
      )}
    </div>
  );
}
