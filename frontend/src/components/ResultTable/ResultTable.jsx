/* ResultTable Component */
import { useNavigate } from 'react-router-dom';
import { formatDateTime } from '../../utils/formatDate';
import { getSeverityBadgeClass } from '../../utils/severityColors';
import './ResultTable.css';

export default function ResultTable({ results = [], title = 'Search Results' }) {
  const navigate = useNavigate();

  if (!results.length) return null;

  return (
    <div className="result-table-container">
      <div className="result-table-header">
        <h3>{title}</h3>
        <span className="result-table-count">{results.length} events found</span>
      </div>
      <div className="result-table-wrapper">
        <table className="result-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Computer</th>
              <th>Username</th>
              <th>Event ID</th>
              <th>Process</th>
              <th>Parent Process</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {results.map((row) => (
              <tr key={row.id}>
                <td>{formatDateTime(row.timestamp)}</td>
                <td>{row.computer}</td>
                <td>{row.username}</td>
                <td>{row.eventId}</td>
                <td><span className="result-table-process">{row.process}</span></td>
                <td><span className="result-table-process">{row.parentProcess}</span></td>
                <td>
                  <span className={`badge ${getSeverityBadgeClass(row.severity)}`}>
                    {row.severity}
                  </span>
                </td>
                <td>{row.status}</td>
                <td>
                  <button
                    className="result-table-action-btn"
                    onClick={() => navigate('/investigation')}
                  >
                    Investigate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
