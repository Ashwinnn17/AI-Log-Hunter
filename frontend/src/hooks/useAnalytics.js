/* ===================================================
   useAnalytics — Custom hook for analytics data
   =================================================== */
import { useState, useCallback } from 'react';
import api from '../services/api';
import { analyticsData } from '../utils/mockData';

export function useAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /** Fetch analytics data from the backend, fall back to mock on failure */
  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/analytics');
      setData(response.data);
    } catch (err) {
      console.warn('[useAnalytics] Backend unavailable — using mock data.', err?.message);
      // Graceful fallback: use mock data so the dashboard still renders
      setData(analyticsData);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    data,
    loading,
    error,
    fetchAnalytics,
  };
}

