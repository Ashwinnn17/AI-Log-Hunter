/* ===================================================
   Hunt Service — placeholder API calls for threat hunting
   =================================================== */
import api from './api';
import { mockSearchResults, mockInvestigation, mockTimeline, mockMITRETechniques, mockIOCs, mockAISummary, mockRecommendedActions } from '../utils/mockData';

/**
 * Execute a threat hunt query.
 * @param {string} query - The search query
 * @param {object} filters - Search filters (timeRange, etc.)
 * @returns {Promise<Array>} Search results
 */
export async function searchEvents(query, filters = {}) {
  try {
    const response = await api.post('/hunt/search', { query, ...filters });
    return response.data;
  } catch {
    // Return mock data when backend is unavailable
    return mockSearchResults;
  }
}

/**
 * Get investigation details.
 * @param {string} investigationId
 * @returns {Promise<object>}
 */
export async function getInvestigation(investigationId) {
  try {
    const response = await api.get(`/hunt/investigation/${investigationId}`);
    return response.data;
  } catch {
    return mockInvestigation;
  }
}

/**
 * Get attack timeline for an investigation.
 * @param {string} investigationId
 * @returns {Promise<Array>}
 */
export async function getTimeline(investigationId) {
  try {
    const response = await api.get(`/hunt/investigation/${investigationId}/timeline`);
    return response.data;
  } catch {
    return mockTimeline;
  }
}

/**
 * Get MITRE ATT&CK mappings.
 * @param {string} investigationId
 * @returns {Promise<Array>}
 */
export async function getMITRETechniques(investigationId) {
  try {
    const response = await api.get(`/hunt/investigation/${investigationId}/mitre`);
    return response.data;
  } catch {
    return mockMITRETechniques;
  }
}

/**
 * Get indicators of compromise.
 * @param {string} investigationId
 * @returns {Promise<object>}
 */
export async function getIOCs(investigationId) {
  try {
    const response = await api.get(`/hunt/investigation/${investigationId}/iocs`);
    return response.data;
  } catch {
    return mockIOCs;
  }
}

/**
 * Get AI investigation summary.
 * @param {string} investigationId
 * @returns {Promise<Array>}
 */
export async function getAISummary(investigationId) {
  try {
    const response = await api.get(`/hunt/investigation/${investigationId}/ai-summary`);
    return response.data;
  } catch {
    return mockAISummary;
  }
}

/**
 * Get recommended actions.
 * @param {string} investigationId
 * @returns {Promise<Array>}
 */
export async function getRecommendedActions(investigationId) {
  try {
    const response = await api.get(`/hunt/investigation/${investigationId}/actions`);
    return response.data;
  } catch {
    return mockRecommendedActions;
  }
}
