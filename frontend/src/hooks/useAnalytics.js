/* ===================================================
   useAnalytics — Custom hook for analytics data
   =================================================== */
import { useState, useCallback } from 'react';
import { analyticsData } from '../utils/mockData';

export function useAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /** Fetch analytics data */
  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // In production, this would call an API endpoint
      // For now, simulate async loading with mock data
      await new Promise((resolve) => setTimeout(resolve, 500));
      setData(analyticsData);
    } catch (err) {
      setError(err.message);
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
