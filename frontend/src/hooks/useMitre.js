import { useState } from 'react';
import { getMitreMappings } from '../services/mitreService';

/**
 * Hook for MITRE ATT&CK mapping.
 * Accepts current search results and returns a list of matched techniques.
 */
export const useMitre = () => {
  const [techniques, setTechniques] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mapped, setMapped] = useState(false);

  const mapToMitre = async (events) => {
    setLoading(true);
    setError(null);
    setTechniques([]);
    setMapped(false);
    try {
      const result = await getMitreMappings(events);
      setTechniques(result.techniques ?? []);
      setMapped(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setTechniques([]);
    setError(null);
    setMapped(false);
  };

  return { techniques, loading, error, mapped, mapToMitre, reset };
};
