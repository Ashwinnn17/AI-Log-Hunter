import { useState } from 'react';
import { aiSearchEvents } from '../services/searchService';

/**
 * Hook for AI natural-language-powered search.
 * Shares the same result shape as useSearch so the same ResultsTable can be reused.
 */
const AI_SEARCH_CACHE_KEY = 'ai_log_hunter_last_ai_search';

export const useAISearch = () => {
  const [results, setResults] = useState(() => {
    try {
      const cached = sessionStorage.getItem(AI_SEARCH_CACHE_KEY);
      return cached ? JSON.parse(cached).results : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [queryTime, setQueryTime] = useState(() => {
    try {
      const cached = sessionStorage.getItem(AI_SEARCH_CACHE_KEY);
      return cached ? JSON.parse(cached).queryTime : null;
    } catch {
      return null;
    }
  });
  const [totalResults, setTotalResults] = useState(() => {
    try {
      const cached = sessionStorage.getItem(AI_SEARCH_CACHE_KEY);
      return cached ? JSON.parse(cached).totalResults : 0;
    } catch {
      return 0;
    }
  });

  const performAISearch = async (query) => {
    if (!query || !query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await aiSearchEvents(query.trim());
      const events = response.events ?? [];
      const total = response.total_results ?? 0;
      const qTime = response.query_time_ms ?? null;

      setResults(events);
      setTotalResults(total);
      setQueryTime(qTime);

      try {
        sessionStorage.setItem(AI_SEARCH_CACHE_KEY, JSON.stringify({
          results: events,
          totalResults: total,
          queryTime: qTime,
        }));
      } catch (e) {
        console.warn('Failed to cache AI search results:', e);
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

  const resetAISearch = () => {
    setResults([]);
    setError(null);
    setQueryTime(null);
    setTotalResults(0);
    try {
      sessionStorage.removeItem(AI_SEARCH_CACHE_KEY);
    } catch (e) {
      console.warn('Failed to clear cached AI search results:', e);
    }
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
