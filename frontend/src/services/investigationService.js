import api from './api';

/**
 * Sends the current search results to the backend for AI-powered investigation analysis.
 * @param {Array} events - Array of event objects from a SearchResponse.
 * @returns {Promise<{summary: string, risk_level: string}>}
 */
export const generateInvestigationSummary = async (events) => {
  try {
    const response = await api.post('/ai/investigation', { events }, { timeout: 90000 });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || 'An error occurred during investigation analysis.');
    } else if (error.request) {
      throw new Error('No response from server. Is the backend running?');
    } else {
      throw new Error(error.message);
    }
  }
};
