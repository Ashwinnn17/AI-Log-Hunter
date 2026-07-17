import { useState } from 'react';
import { searchEvents } from '../services/searchService';

export const useSearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [queryTime, setQueryTime] = useState(null);
  const [totalResults, setTotalResults] = useState(0);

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
      setResults(response.events);
      setTotalResults(response.total_results);
      setQueryTime(response.query_time_ms);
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
