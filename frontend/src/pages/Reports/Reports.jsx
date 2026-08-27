import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineDocumentText, HiMagnifyingGlass, HiSparkles } from 'react-icons/hi2';
import ReportCard from '../../components/ReportCard/ReportCard';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import EmptyState from '../../components/EmptyState/EmptyState';
import { useReports } from '../../hooks/useReports';
import { ROUTES } from '../../utils/constants';
import './Reports.css';

export default function Reports() {
  const navigate = useNavigate();
  const {
    reports,
    loading,
    fetchReports,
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

      {reports && reports.length > 0 ? (
        <div className="reports-grid">
          {reports.map((report, idx) => (
            <ReportCard
              key={report.id}
              report={report}
              onExportJSON={() => handleExportJSON(report.id)}
              onExportCSV={() => handleExportCSV(report.id)}
              delay={idx * 0.05}
            />
          ))}
        </div>
      ) : (
        <div className="reports-empty-wrapper">
          <EmptyState
            icon={HiOutlineDocumentText}
            title="No Reports Generated Yet"
            description="Reports are automatically generated every time you perform a Threat Hunt or AI Hunt search. Run your first search to create an exportable incident report."
          />
          <div className="reports-empty-actions">
            <button
              className="reports-cta-btn primary"
              onClick={() => navigate(ROUTES.HUNT)}
            >
              <HiMagnifyingGlass /> Go to Threat Hunt
            </button>
            <button
              className="reports-cta-btn secondary"
              onClick={() => navigate(ROUTES.AI_HUNT)}
            >
              <HiSparkles /> Try AI Threat Hunt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
