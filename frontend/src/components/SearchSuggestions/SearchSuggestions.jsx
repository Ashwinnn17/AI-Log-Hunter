/* SearchSuggestions Component */
import { HiOutlineBolt } from 'react-icons/hi2';
import './SearchSuggestions.css';

const defaultSuggestions = [
  'Show suspicious PowerShell executions',
  'Find failed login attempts',
  'Show registry modifications',
  'Find suspicious process creation',
  'Show outbound network connections',
  'List all rundll32.exe activity',
];

export default function SearchSuggestions({ suggestions = defaultSuggestions, onSelect }) {
  return (
    <div className="search-suggestions">
      <div className="search-suggestions-title">Suggested Investigations</div>
      <div className="search-suggestions-grid">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            className="search-suggestion-card"
            onClick={() => onSelect?.(suggestion)}
          >
            <HiOutlineBolt className="search-suggestion-icon" />
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
