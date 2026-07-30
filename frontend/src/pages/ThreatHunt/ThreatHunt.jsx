import { useState } from 'react';
import { HiMagnifyingGlass, HiOutlineXMark, HiOutlineExclamationTriangle } from 'react-icons/hi2';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import InvestigationCard from '../../components/InvestigationCard/InvestigationCard';
import MITREPanel from '../../components/MITREPanel/MITREPanel';
import IOCPanel from '../../components/IOCPanel/IOCPanel';
import { useSearch } from '../../hooks/useSearch';
import { useInvestigation } from '../../hooks/useInvestigation';
import { useMitre } from '../../hooks/useMitre';
import { useIOC } from '../../hooks/useIOC';
import './ThreatHunt.css';

export default function ThreatHunt() {
  const {
    results,
    loading,
    error,
    queryTime,
    totalResults,
    performSearch,
    resetSearch
  } = useSearch();

  const investigation = useInvestigation();
  const mitre = useMitre();
  const ioc = useIOC();

  // Search form state
  const [filters, setFilters] = useState({
    process_name: '',
    event_id: '',
    username: '',
    computer: '',
    provider: '',
    from: '',
    to: ''
  });

  // Table sorting state
  const [sortConfig, setSortConfig] = useState({ key: 'timestamp', direction: 'desc' });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    investigation.reset();
    mitre.reset();
    ioc.reset();
    performSearch(filters);
  };

  const handleReset = () => {
    setFilters({
      process_name: '',
      event_id: '',
      username: '',
      computer: '',
      provider: '',
      from: '',
      to: ''
    });
    resetSearch();
    investigation.reset();
    mitre.reset();
    ioc.reset();
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sort results client-side
  const sortedResults = [...results].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  return (
    <div className="hunt-page">
      <div className="hunt-hero">
        <h1>Threat Hunt</h1>
        <p>Investigate Windows Event Logs and Sysmon data using structured search</p>
      </div>

      <div className="search-panel">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-grid">
            <div className="form-group">
              <label>Process Name</label>
              <input type="text" name="process_name" value={filters.process_name} onChange={handleInputChange} placeholder="e.g. powershell.exe" />
            </div>
            <div className="form-group">
              <label>Event ID</label>
              <input type="number" name="event_id" value={filters.event_id} onChange={handleInputChange} placeholder="e.g. 4688" />
            </div>
            <div className="form-group">
              <label>Username</label>
              <input type="text" name="username" value={filters.username} onChange={handleInputChange} placeholder="e.g. CORP\admin" />
            </div>
            <div className="form-group">
              <label>Computer</label>
              <input type="text" name="computer" value={filters.computer} onChange={handleInputChange} placeholder="e.g. DESKTOP-01" />
            </div>
            <div className="form-group">
              <label>Provider</label>
              <input type="text" name="provider" value={filters.provider} onChange={handleInputChange} placeholder="e.g. Microsoft-Windows-Security-Auditing" />
            </div>
            <div className="form-group">
              <label>From Date/Time</label>
              <input type="datetime-local" name="from" value={filters.from} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>To Date/Time</label>
              <input type="datetime-local" name="to" value={filters.to} onChange={handleInputChange} />
            </div>
          </div>
          
          <div className="search-actions">
            <button type="submit" className="btn-search" disabled={loading}>
              <HiMagnifyingGlass /> Search
            </button>
            <button type="button" className="btn-reset" onClick={handleReset} disabled={loading}>
              <HiOutlineXMark /> Reset
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="error-message">
          <HiOutlineExclamationTriangle />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <LoadingSpinner text="Searching Elasticsearch..." />
        </div>
      )}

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
                    <th onClick={() => handleSort('timestamp')}>Timestamp {sortConfig.key === 'timestamp' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                    <th onClick={() => handleSort('computer')}>Computer {sortConfig.key === 'computer' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                    <th onClick={() => handleSort('username')}>Username {sortConfig.key === 'username' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                    <th onClick={() => handleSort('provider')}>Provider {sortConfig.key === 'provider' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                    <th onClick={() => handleSort('event_id')}>Event ID {sortConfig.key === 'event_id' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                    <th onClick={() => handleSort('process_name')}>Process Name {sortConfig.key === 'process_name' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                    <th onClick={() => handleSort('parent_process')}>Parent Process {sortConfig.key === 'parent_process' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                    <th onClick={() => handleSort('command_line')}>Command Line {sortConfig.key === 'command_line' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedResults.map((event, idx) => (
                    <tr key={idx}>
                      <td>{event.timestamp || '—'}</td>
                      <td>{event.computer || '—'}</td>
                      <td>{event.username || '—'}</td>
                      <td>{event.provider || '—'}</td>
                      <td>{event.event_id || '—'}</td>
                      <td>{event.process_name || '—'}</td>
                      <td>{event.parent_process || '—'}</td>
                      <td className="cmdline-cell" title={event.command_line}>{event.command_line || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <p>No results found matching the selected filters.</p>
            </div>
          )}

          {/* AI Investigation Summary */}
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

          {/* MITRE ATT&CK Mapping */}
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

          {/* IOC Extraction */}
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
