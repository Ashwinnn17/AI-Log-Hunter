/* ===================================================
   useReports — Custom hook for report management
   =================================================== */
import { useState, useCallback } from 'react';
import { getReports, downloadReportPDF, exportReportJSON, exportReportCSV } from '../services/reportService';

export function useReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /** Fetch all reports */
  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getReports();
      setReports(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  /** Download a report as PDF */
  const handleDownloadPDF = useCallback(async (reportId) => {
    await downloadReportPDF(reportId);
  }, []);

  /** Export a report as JSON */
  const handleExportJSON = useCallback(async (reportId) => {
    await exportReportJSON(reportId);
  }, []);

  /** Export a report as CSV */
  const handleExportCSV = useCallback(async (reportId) => {
    await exportReportCSV(reportId);
  }, []);

  return {
    reports,
    loading,
    error,
    fetchReports,
    handleDownloadPDF,
    handleExportJSON,
    handleExportCSV,
  };
}
