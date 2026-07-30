import api from './api';

/**
 * Sends the current search results to the backend for MITRE ATT&CK mapping.
 * @param {Array} events - Array of event objects from a SearchResponse.
 * @returns {Promise<{techniques: Array}>}
 */
export const getMitreMappings = async (events) => {
  try {
    const response = await api.post('/ai/mitre', { events });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || 'An error occurred during MITRE mapping.');
    } else if (error.request) {
      throw new Error('No response from server. Is the backend running?');
    } else {
      throw new Error(error.message);
    }
  }
};
