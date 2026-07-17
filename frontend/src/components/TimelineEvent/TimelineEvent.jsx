/* TimelineEvent Component — Individual card on the vertical timeline */
import { formatTime } from '../../utils/formatDate';
import { getSeverityColors, getSeverityBadgeClass } from '../../utils/severityColors';
import './TimelineEvent.css';

export default function TimelineEvent({ event, index }) {
  const colors = getSeverityColors(event.severity);

  return (
    <div className="timeline-event" style={{ animationDelay: `${index * 0.08}s` }}>
      <div className="timeline-event-dot" style={{ background: colors.dot }} />
      <div className="timeline-event-card">
        <div className="timeline-event-header">
          <span className="timeline-event-title">{event.title}</span>
          <span className="timeline-event-time">{formatTime(event.time)}</span>
        </div>
        <p className="timeline-event-description">{event.description}</p>
        <div className="timeline-event-meta">
          <span className={`badge ${getSeverityBadgeClass(event.severity)}`}>{event.severity}</span>
          <span>Event ID: {event.eventId}</span>
          <span className="timeline-event-process">{event.process}</span>
        </div>
      </div>
    </div>
  );
}
