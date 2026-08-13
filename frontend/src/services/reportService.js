/* ===================================================
   Report Service — API calls for the Reports feature
   =================================================== */
import api from './api';
import { mockReports } from '../utils/mockData';

/**
 * Trigger a browser file download from a Blob.
 * @param {Blob} blob
 * @param {string} filename
 */
function _triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Get all reports.
 * @returns {Promise<Array>}
 */
export async function getReports() {
  try {
    const response = await api.get('/reports');
    // Backend returns { reports: [...], total: N }
    return response.data.reports ?? response.data;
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
 * Download report as PDF.
 * @param {string} reportId
 */
export async function downloadReportPDF(reportId) {
  try {
    const response = await api.get(`/reports/${reportId}/download/pdf`, {
      responseType: 'blob',
    });
    _triggerDownload(
      new Blob([response.data], { type: 'application/pdf' }),
      `report-${reportId}.pdf`
    );
  } catch (err) {
    console.error('[reportService] PDF download failed:', err?.message);
    throw new Error('PDF download failed. Is the backend running?');
  }
}

/**
 * Export report as JSON.
 * @param {string} reportId
 */
export async function exportReportJSON(reportId) {
  try {
    const response = await api.get(`/reports/${reportId}/export/json`, {
      responseType: 'blob',
    });
    _triggerDownload(
      new Blob([response.data], { type: 'application/json' }),
      `report-${reportId}.json`
    );
  } catch (err) {
    console.error('[reportService] JSON export failed:', err?.message);
    throw new Error('JSON export failed. Is the backend running?');
  }
}

/**
 * Export report as CSV.
 * @param {string} reportId
 */
export async function exportReportCSV(reportId) {
  try {
    const response = await api.get(`/reports/${reportId}/export/csv`, {
      responseType: 'blob',
    });
    _triggerDownload(
      new Blob([response.data], { type: 'text/csv' }),
      `report-${reportId}.csv`
    );
  } catch (err) {
    console.error('[reportService] CSV export failed:', err?.message);
    throw new Error('CSV export failed. Is the backend running?');
  }
}

