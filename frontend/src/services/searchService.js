import api from './api';

/**
 * Executes a structured search against the backend API.
 * @param {Object} filters - Search filters.
 * @returns {Promise<Object>} SearchResponse with total_results, query_time_ms, events.
 */
export const searchEvents = async (filters) => {
  try {
    const response = await api.post('/search', filters);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || 'An error occurred during search.');
    } else if (error.request) {
      throw new Error('No response received from the server. Is the backend running?');
    } else {
      throw new Error(error.message);
    }
  }
};

/**
 * Executes an AI-powered natural language search.
 * The backend translates the query → Ollama → Normalizer → Elasticsearch.
 * Returns the same SearchResponse format as searchEvents.
 * @param {string} query - Natural language query string.
 * @returns {Promise<Object>} SearchResponse with total_results, query_time_ms, events.
 */
export const aiSearchEvents = async (query) => {
  try {
    const response = await api.post('/ai/search', { query }, { timeout: 90000 });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || 'An error occurred during AI search.');
    } else if (error.request) {
      throw new Error('No response from server. Is the backend running?');
    } else {
      throw new Error(error.message);
    }
  }
};
