/* ===================================================
   Reports Page
   Grid of report cards with export actions
   =================================================== */
import { useEffect } from 'react';
import ReportCard from '../../components/ReportCard/ReportCard';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { useReports } from '../../hooks/useReports';
import './Reports.css';

export default function Reports() {
  const {
    reports,
    loading,
    fetchReports,
    handleDownloadPDF,
    handleExportJSON,
    handleExportCSV,
  } = useReports();

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  if (loading) return <LoadingSpinner text="Loading reports..." />;

  return (
    <div className="reports-page">
      <h1>Reports</h1>
      <p className="reports-page-subtitle">
        View and export generated threat hunting and incident reports.
      </p>

      <div className="reports-grid">
        {reports.map((report, idx) => (
          <ReportCard
            key={report.id}
            report={report}
            onPreview={() => alert(`Preview: ${report.title}`)}
            onDownloadPDF={() => handleDownloadPDF(report.id)}
            onExportJSON={() => handleExportJSON(report.id)}
            onExportCSV={() => handleExportCSV(report.id)}
            delay={idx * 0.05}
          />
        ))}
      </div>
    </div>
  );
}
