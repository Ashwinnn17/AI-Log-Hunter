import { useState } from 'react';
import { generateInvestigationSummary } from '../services/investigationService';

/**
 * Hook for AI investigation summary.
 * Accepts current search results and returns summary + risk_level.
 */
export const useInvestigation = () => {
  const [summary, setSummary] = useState(null);
  const [riskLevel, setRiskLevel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const investigate = async (events) => {
    setLoading(true);
    setError(null);
    setSummary(null);
    setRiskLevel(null);
    try {
      const result = await generateInvestigationSummary(events);
      setSummary(result.summary);
      setRiskLevel(result.risk_level);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSummary(null);
    setRiskLevel(null);
    setError(null);
  };

  return { summary, riskLevel, loading, error, investigate, reset };
};
