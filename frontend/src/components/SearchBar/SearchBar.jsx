/* SearchBar Component */
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2';
import './SearchBar.css';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'What would you like to investigate?',
  loading = false,
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !loading) {
      onSubmit?.();
    }
  };

  return (
    <div className="search-bar">
      <div className="search-bar-input-wrapper">
        <HiOutlineMagnifyingGlass className="search-bar-icon" />
        <input
          type="text"
          className="search-bar-input"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          id="search-bar-main"
        />
        <button
          className="search-bar-submit"
          onClick={onSubmit}
          disabled={loading || !value?.trim()}
        >
          <HiOutlineMagnifyingGlass />
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>
    </div>
  );
}
