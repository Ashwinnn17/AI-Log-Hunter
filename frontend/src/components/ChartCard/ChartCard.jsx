/* ChartCard Component — Wrapper for Recharts charts */
import './ChartCard.css';

export default function ChartCard({ title, icon: Icon, children, delay = 0 }) {
  return (
    <div className="chart-card" style={{ animationDelay: `${delay}s` }}>
      <div className="chart-card-title">
        {Icon && <Icon />}
        {title}
      </div>
      <div className="chart-card-body">
        {children}
      </div>
    </div>
  );
}
