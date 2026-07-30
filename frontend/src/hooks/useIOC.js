import { useState } from 'react';
import { extractIOCs } from '../services/iocService';

const EMPTY_IOCS = {
  executables: [],
  ip_addresses: [],
  domains: [],
  urls: [],
  hashes: [],
  registry_keys: [],
  file_paths: [],
};

/**
 * Hook for IOC extraction.
 * Accepts current search results and returns categorised indicators.
 */
export const useIOC = () => {
  const [iocs, setIOCs] = useState(EMPTY_IOCS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [extracted, setExtracted] = useState(false);

  const extractFromEvents = async (events) => {
    setLoading(true);
    setError(null);
    setIOCs(EMPTY_IOCS);
    setExtracted(false);
    try {
      const result = await extractIOCs(events);
      setIOCs(result);
      setExtracted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setIOCs(EMPTY_IOCS);
    setError(null);
    setExtracted(false);
  };

  return { iocs, loading, error, extracted, extractFromEvents, reset };
};
