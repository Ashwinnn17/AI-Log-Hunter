import { useState } from 'react';
import { aiSearchEvents } from '../services/searchService';

/**
 * Hook for AI natural-language-powered search.
 * Shares the same result shape as useSearch so the same ResultsTable can be reused.
 */
export const useAISearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [queryTime, setQueryTime] = useState(null);
  const [totalResults, setTotalResults] = useState(0);

  const performAISearch = async (query) => {
    if (!query || !query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await aiSearchEvents(query.trim());
      setResults(response.events ?? []);
      setTotalResults(response.total_results ?? 0);
      setQueryTime(response.query_time_ms ?? null);
    } catch (err) {
      setError(err.message);
      setResults([]);
      setTotalResults(0);
      setQueryTime(null);
    } finally {
      setLoading(false);
    }
  };

  const resetAISearch = () => {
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
    performAISearch,
    resetAISearch,
  };
};
