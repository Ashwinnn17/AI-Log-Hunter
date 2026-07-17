import { HiOutlineShieldCheck, HiOutlineExclamationTriangle, HiSparkles } from 'react-icons/hi2';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import './InvestigationCard.css';

const RISK_META = {
  Low:    { className: 'risk-low',    label: 'Low Risk' },
  Medium: { className: 'risk-medium', label: 'Medium Risk' },
  High:   { className: 'risk-high',   label: 'High Risk' },
};

/**
 * InvestigationCard
 * Renders the AI investigation summary card below search results.
 * Handles loading, error, and the summary/risk display states.
 */
export default function InvestigationCard({ events, summary, riskLevel, loading, error, onInvestigate, onReset }) {
  const risk = RISK_META[riskLevel] ?? null;

  return (
    <div className="investigation-card">
      <div className="investigation-card-header">
        <span className="investigation-card-title">
          <HiSparkles /> AI Investigation Summary
        </span>
        <div className="investigation-card-actions">
          {(summary || error) && (
            <button className="btn-inv-reset" onClick={onReset} disabled={loading}>
              Clear
            </button>
          )}
          <button
            className="btn-investigate"
            onClick={() => onInvestigate(events)}
            disabled={loading || !events || events.length === 0}
          >
            {loading ? 'Analysing…' : 'Generate Investigation Summary'}
          </button>
        </div>
      </div>

      {loading && (
        <div className="investigation-loading">
          <LoadingSpinner text="AI is analysing the events…" />
        </div>
      )}

      {!loading && error && (
        <div className="investigation-error">
          <HiOutlineExclamationTriangle />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && summary && (
        <div className="investigation-body">
          {risk && (
            <div className={`risk-badge ${risk.className}`}>
              <HiOutlineShieldCheck />
              {risk.label}
            </div>
          )}
          <p className="investigation-summary">{summary}</p>
        </div>
      )}
    </div>
  );
}
