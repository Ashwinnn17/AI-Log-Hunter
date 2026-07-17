/* SearchFilters Component */
import { TIME_RANGES } from '../../utils/constants';
import './SearchFilters.css';

const quickFilters = [
  'All Events',
  'Process Creation',
  'Network',
  'Registry',
  'Logon',
  'DNS',
  'File',
];

export default function SearchFilters({
  timeRange,
  onTimeRangeChange,
  activeFilter = 'All Events',
  onFilterChange,
}) {
  return (
    <div className="search-filters">
      <span className="search-filters-label">Time Range:</span>
      <select
        className="search-filters-select"
        value={timeRange}
        onChange={(e) => onTimeRangeChange?.(e.target.value)}
        id="time-range-select"
      >
        {TIME_RANGES.map((tr) => (
          <option key={tr.value} value={tr.value}>{tr.label}</option>
        ))}
      </select>

      <span className="search-filters-label" style={{ marginLeft: '8px' }}>Filter:</span>
      {quickFilters.map((filter) => (
        <button
          key={filter}
          className={`search-filter-chip ${activeFilter === filter ? 'active' : ''}`}
          onClick={() => onFilterChange?.(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}
