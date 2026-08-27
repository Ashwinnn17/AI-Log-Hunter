import { useState } from 'react';
import { searchEvents } from '../services/searchService';

const SEARCH_CACHE_KEY = 'ai_log_hunter_last_search';

export const useSearch = () => {
  const [results, setResults] = useState(() => {
    try {
      const cached = sessionStorage.getItem(SEARCH_CACHE_KEY);
      return cached ? JSON.parse(cached).results : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [queryTime, setQueryTime] = useState(() => {
    try {
      const cached = sessionStorage.getItem(SEARCH_CACHE_KEY);
      return cached ? JSON.parse(cached).queryTime : null;
    } catch {
      return null;
    }
  });
  const [totalResults, setTotalResults] = useState(() => {
    try {
      const cached = sessionStorage.getItem(SEARCH_CACHE_KEY);
      return cached ? JSON.parse(cached).totalResults : 0;
    } catch {
      return 0;
    }
  });

  const performSearch = async (filters) => {
    setLoading(true);
    setError(null);
    try {
      // Cleanup filters to remove empty strings
      const cleanedFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
      );

      // Handle time_range specially
      if (cleanedFilters.from || cleanedFilters.to) {
        cleanedFilters.time_range = {};
        if (cleanedFilters.from) cleanedFilters.time_range.from = cleanedFilters.from;
        if (cleanedFilters.to) cleanedFilters.time_range.to = cleanedFilters.to;
        delete cleanedFilters.from;
        delete cleanedFilters.to;
      }
      
      const response = await searchEvents(cleanedFilters);
      const events = response.events ?? [];
      const total = response.total_results ?? 0;
      const qTime = response.query_time_ms ?? 0;

      setResults(events);
      setTotalResults(total);
      setQueryTime(qTime);

      try {
        sessionStorage.setItem(SEARCH_CACHE_KEY, JSON.stringify({
          results: events,
          totalResults: total,
          queryTime: qTime,
        }));
      } catch (e) {
        console.warn('Failed to cache search results:', e);
      }
    } catch (err) {
      setError(err.message);
      setResults([]);
      setTotalResults(0);
      setQueryTime(null);
    } finally {
      setLoading(false);
    }
  };

  const resetSearch = () => {
    setResults([]);
    setError(null);
    setQueryTime(null);
    setTotalResults(0);
    try {
      sessionStorage.removeItem(SEARCH_CACHE_KEY);
    } catch (e) {
      console.warn('Failed to clear cached search results:', e);
    }
  };

  return {
    results,
    loading,
    error,
    queryTime,
    totalResults,
    performSearch,
    resetSearch
  };
};
