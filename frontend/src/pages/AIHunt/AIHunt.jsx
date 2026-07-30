import { useState } from 'react';
import { HiSparkles, HiOutlineXMark, HiOutlineExclamationTriangle } from 'react-icons/hi2';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import InvestigationCard from '../../components/InvestigationCard/InvestigationCard';
import MITREPanel from '../../components/MITREPanel/MITREPanel';
import IOCPanel from '../../components/IOCPanel/IOCPanel';
import { useAISearch } from '../../hooks/useAISearch';
import { useInvestigation } from '../../hooks/useInvestigation';
import { useMitre } from '../../hooks/useMitre';
import { useIOC } from '../../hooks/useIOC';
import './AIHunt.css';

export default function AIHunt() {
  const {
    results,
    loading,
    error,
    queryTime,
    totalResults,
    performAISearch,
    resetAISearch,
  } = useAISearch();

  const investigation = useInvestigation();
  const mitre = useMitre();
  const ioc = useIOC();

  const [query, setQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'timestamp', direction: 'desc' });

  const handleSubmit = (e) => {
    e.preventDefault();
    investigation.reset();
    mitre.reset();
    ioc.reset();
    performAISearch(query);
  };

  const handleReset = () => {
    setQuery('');
    resetAISearch();
    investigation.reset();
    mitre.reset();
    ioc.reset();
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const sortedResults = [...results].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const sortIndicator = (key) =>
    sortConfig.key === key ? (sortConfig.direction === 'asc' ? ' ▲' : ' ▼') : '';

  const suggestions = [
    'Show suspicious PowerShell executions.',
    'Find failed login attempts.',
    'Show registry modifications.',
    'Find process creation events.',
    'Show successful logons.',
  ];

  return (
    <div className="ai-hunt-page">
      <div className="ai-hunt-hero">
        <div className="ai-hunt-hero-icon"><HiSparkles /></div>
        <h1>AI Threat Hunt</h1>
        <p>Describe what you're looking for in plain English. The AI will translate it into a precise Elasticsearch query.</p>
      </div>

      <div className="ai-search-panel">
        <form onSubmit={handleSubmit} className="ai-search-form">
          <div className="ai-search-input-row">
            <input
              id="ai-hunt-input"
              type="text"
              className="ai-search-input"
              placeholder="e.g. Show suspicious PowerShell executions."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={loading}
              autoComplete="off"
            />
            <button type="submit" className="btn-investigate" disabled={loading || !query.trim()}>
              <HiSparkles /> Investigate
            </button>
            {(results.length > 0 || error) && (
              <button type="button" className="btn-clear" onClick={handleReset} disabled={loading}>
                <HiOutlineXMark /> Clear
              </button>
            )}
          </div>
        </form>

        {/* Suggestion chips — only shown before first search */}
        {results.length === 0 && !error && queryTime === null && !loading && (
          <div className="ai-suggestions">
            <span className="ai-suggestions-label">Try:</span>
            {suggestions.map((s) => (
              <button
                key={s}
                className="ai-suggestion-chip"
                onClick={() => { setQuery(s); performAISearch(s); }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="error-message">
          <HiOutlineExclamationTriangle />
          <span>{error}</span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="loading-container">
          <LoadingSpinner text="AI is analysing your query…" />
        </div>
      )}

      {/* Results — reuse same table structure as ThreatHunt */}
      {!loading && !error && queryTime !== null && (
        <div className="results-container">
          <div className="results-meta">
            <span><strong>Total Results:</strong> {totalResults}</span>
            <span><strong>Query Time:</strong> {queryTime} ms</span>
          </div>

          {sortedResults.length > 0 ? (
            <div className="table-responsive">
              <table className="results-table">
                <thead>
                  <tr>
                    <th onClick={() => handleSort('timestamp')}>Timestamp{sortIndicator('timestamp')}</th>
                    <th onClick={() => handleSort('computer')}>Computer{sortIndicator('computer')}</th>
                    <th onClick={() => handleSort('username')}>Username{sortIndicator('username')}</th>
                    <th onClick={() => handleSort('provider')}>Provider{sortIndicator('provider')}</th>
                    <th onClick={() => handleSort('event_id')}>Event ID{sortIndicator('event_id')}</th>
                    <th onClick={() => handleSort('process_name')}>Process Name{sortIndicator('process_name')}</th>
                    <th onClick={() => handleSort('parent_process')}>Parent Process{sortIndicator('parent_process')}</th>
                    <th onClick={() => handleSort('command_line')}>Command Line{sortIndicator('command_line')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedResults.map((event, idx) => (
                    <tr key={idx}>
                      <td>{event.timestamp || '\u2014'}</td>
                      <td>{event.computer || '\u2014'}</td>
                      <td>{event.username || '\u2014'}</td>
                      <td>{event.provider || '\u2014'}</td>
                      <td>{event.event_id || '\u2014'}</td>
                      <td>{event.process_name || '\u2014'}</td>
                      <td>{event.parent_process || '\u2014'}</td>
                      <td className="cmdline-cell" title={event.command_line}>{event.command_line || '\u2014'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <p>No events matched your query.</p>
            </div>
          )}

          {/* AI Investigation Summary — shown after results are loaded */}
          {sortedResults.length > 0 && (
            <InvestigationCard
              events={results}
              summary={investigation.summary}
              riskLevel={investigation.riskLevel}
              loading={investigation.loading}
              error={investigation.error}
              onInvestigate={investigation.investigate}
              onReset={investigation.reset}
            />
          )}

          {/* MITRE ATT&CK Mapping — shown after results are loaded */}
          {sortedResults.length > 0 && (
            <MITREPanel
              events={results}
              techniques={mitre.techniques}
              loading={mitre.loading}
              error={mitre.error}
              mapped={mitre.mapped}
              onMap={mitre.mapToMitre}
              onReset={mitre.reset}
            />
          )}

          {/* IOC Extraction — shown after results are loaded */}
          {sortedResults.length > 0 && (
            <IOCPanel
              events={results}
              iocs={ioc.iocs}
              loading={ioc.loading}
              error={ioc.error}
              extracted={ioc.extracted}
              onExtract={ioc.extractFromEvents}
              onReset={ioc.reset}
            />
          )}
        </div>
      )}
    </div>
  );
}
