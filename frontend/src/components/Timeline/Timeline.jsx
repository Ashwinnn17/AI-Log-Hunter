/* Timeline Component — vertical event timeline */
import TimelineEvent from '../TimelineEvent/TimelineEvent';
import './Timeline.css';

export default function Timeline({ events = [] }) {
  return (
    <div className="timeline">
      {events.map((event, index) => (
        <TimelineEvent key={event.id} event={event} index={index} />
      ))}
    </div>
  );
}
