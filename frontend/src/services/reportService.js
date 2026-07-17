/* ===================================================
   Report Service — placeholder API calls for reports
   =================================================== */
import api from './api';
import { mockReports } from '../utils/mockData';

/**
 * Get all reports.
 * @returns {Promise<Array>}
 */
export async function getReports() {
  try {
    const response = await api.get('/reports');
    return response.data;
  } catch {
    return mockReports;
  }
}

/**
 * Get a single report by ID.
 * @param {string} reportId
 * @returns {Promise<object>}
 */
export async function getReportById(reportId) {
  try {
    const response = await api.get(`/reports/${reportId}`);
    return response.data;
  } catch {
    return mockReports.find((r) => r.id === reportId) || mockReports[0];
  }
}

/**
 * Download report as PDF (placeholder).
 * @param {string} reportId
 */
export async function downloadReportPDF(reportId) {
  try {
    const response = await api.get(`/reports/${reportId}/download/pdf`, { responseType: 'blob' });
    return response.data;
  } catch {
    console.log('[Mock] Downloading PDF for report:', reportId);
    alert('PDF download is a placeholder. Backend not connected.');
  }
}

/**
 * Export report as JSON (placeholder).
 * @param {string} reportId
 */
export async function exportReportJSON(reportId) {
  try {
    const response = await api.get(`/reports/${reportId}/export/json`);
    return response.data;
  } catch {
    console.log('[Mock] Exporting JSON for report:', reportId);
    alert('JSON export is a placeholder. Backend not connected.');
  }
}

/**
 * Export report as CSV (placeholder).
 * @param {string} reportId
 */
export async function exportReportCSV(reportId) {
  try {
    const response = await api.get(`/reports/${reportId}/export/csv`);
    return response.data;
  } catch {
    console.log('[Mock] Exporting CSV for report:', reportId);
    alert('CSV export is a placeholder. Backend not connected.');
  }
}
