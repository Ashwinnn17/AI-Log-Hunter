/* MITRECard Component — MITRE ATT&CK technique card */
import { getSeverityBadgeClass } from '../../utils/severityColors';
import './MITRECard.css';

export default function MITRECard({ technique, delay = 0 }) {
  return (
    <div className="mitre-card" style={{ animationDelay: `${delay}s` }}>
      <div className="mitre-card-header">
        <span className="mitre-card-id">{technique.id}</span>
        <span className={`badge ${getSeverityBadgeClass(technique.severity)}`}>
          {technique.severity}
        </span>
      </div>
      <div className="mitre-card-name">{technique.name}</div>
      <div className="mitre-card-tactic">{technique.tactic}</div>
      <p className="mitre-card-description">{technique.description}</p>
    </div>
  );
}
