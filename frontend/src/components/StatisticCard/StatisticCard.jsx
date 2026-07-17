/* StatisticCard Component */
import './StatisticCard.css';

export default function StatisticCard({
  icon: Icon,
  value,
  label,
  change,
  iconBg = 'var(--color-primary-light)',
  iconColor = 'var(--color-primary)',
  delay = 0,
}) {
  return (
    <div className="stat-card" style={{ animationDelay: `${delay}s` }}>
      {Icon && (
        <div className="stat-card-icon" style={{ background: iconBg, color: iconColor }}>
          <Icon />
        </div>
      )}
      <div className="stat-card-content">
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-label">{label}</div>
        {change && (
          <div className={`stat-card-change ${change >= 0 ? 'positive' : 'negative'}`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% from last period
          </div>
        )}
      </div>
    </div>
  );
}
