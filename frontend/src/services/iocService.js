import api from './api';

/**
 * Sends the current search results to the backend for IOC extraction.
 * @param {Array} events - Array of event objects from a SearchResponse.
 * @returns {Promise<{executables, ip_addresses, domains, urls, hashes, registry_keys, file_paths}>}
 */
export const extractIOCs = async (events) => {
  try {
    const response = await api.post('/ai/iocs', { events });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || 'An error occurred during IOC extraction.');
    } else if (error.request) {
      throw new Error('No response from server. Is the backend running?');
    } else {
      throw new Error(error.message);
    }
  }
};
