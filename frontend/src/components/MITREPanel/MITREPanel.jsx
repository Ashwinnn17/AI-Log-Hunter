/**
 * MITREPanel Component
 * Renders the full MITRE ATT&CK panel below the InvestigationCard.
 * Shows a "Map to MITRE ATT&CK" button, loading state, error state,
 * a table of matched techniques, and a friendly message when nothing matches.
 */
import { HiOutlineShieldExclamation, HiOutlineExclamationTriangle } from 'react-icons/hi2';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import './MITREPanel.css';

const CONFIDENCE_CLASS = {
  High:   'conf-high',
  Medium: 'conf-medium',
  Low:    'conf-low',
};

export default function MITREPanel({ events, techniques, loading, error, mapped, onMap, onReset }) {
  return (
    <div className="mitre-panel">
      {/* Header */}
      <div className="mitre-panel-header">
        <span className="mitre-panel-title">
          <HiOutlineShieldExclamation /> MITRE ATT&amp;CK Mapping
        </span>
        <div className="mitre-panel-actions">
          {mapped && (
            <button className="btn-mitre-reset" onClick={onReset} disabled={loading}>
              Clear
            </button>
          )}
          <button
            className="btn-mitre-map"
            onClick={() => onMap(events)}
            disabled={loading || !events || events.length === 0}
          >
            {loading ? 'Mapping…' : 'Map to MITRE ATT\u0026CK'}
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mitre-loading">
          <LoadingSpinner text="Mapping events to ATT&CK techniques…" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="mitre-error">
          <HiOutlineExclamationTriangle />
          <span>{error}</span>
        </div>
      )}

      {/* Results table */}
      {!loading && !error && mapped && techniques.length > 0 && (
        <div className="mitre-table-wrap">
          <table className="mitre-table">
            <thead>
              <tr>
                <th>Technique ID</th>
                <th>Name</th>
                <th>Tactic</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {techniques.map((t) => (
                <tr key={t.id}>
                  <td>
                    <a
                      className="mitre-id-link"
                      href={`https://attack.mitre.org/techniques/${t.id.replace('.', '/')}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t.id}
                    </a>
                  </td>
                  <td className="mitre-name">{t.name}</td>
                  <td className="mitre-tactic">{t.tactic}</td>
                  <td>
                    <span className={`mitre-conf-badge ${CONFIDENCE_CLASS[t.confidence] ?? ''}`}>
                      {t.confidence}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* No mappings found */}
      {!loading && !error && mapped && techniques.length === 0 && (
        <div className="mitre-empty">
          <p>No MITRE ATT&amp;CK techniques could be identified from these events.</p>
        </div>
      )}
    </div>
  );
}
