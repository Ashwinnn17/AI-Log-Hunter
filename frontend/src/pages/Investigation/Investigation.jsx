/* ===================================================
   Investigation Page
   Full investigation view with timeline, MITRE, IOCs, AI summary
   =================================================== */
import { useState } from 'react';
import {
  HiOutlineClock,
  HiOutlineShieldCheck,
  HiOutlineFingerPrint,
  HiOutlineSparkles,
  HiOutlineListBullet,
  HiOutlineUser,
  HiOutlineComputerDesktop,
  HiOutlineExclamationTriangle,
  HiOutlineCheck,
  HiOutlineGlobeAlt,
  HiOutlineLink,
  HiOutlineHashtag,
} from 'react-icons/hi2';
import Timeline from '../../components/Timeline/Timeline';
import MITRECard from '../../components/MITRECard/MITRECard';
import IOCCard from '../../components/IOCCard/IOCCard';
import AISummaryPanel from '../../components/AISummaryPanel/AISummaryPanel';
import { getSeverityBadgeClass } from '../../utils/severityColors';
import { formatDateTime } from '../../utils/formatDate';
import {
  mockInvestigation,
  mockTimeline,
  mockMITRETechniques,
  mockIOCs,
  mockAISummary,
  mockRecommendedActions,
} from '../../utils/mockData';
import './Investigation.css';

export default function Investigation() {
  const inv = mockInvestigation;
  const [actions, setActions] = useState(mockRecommendedActions);

  const toggleAction = (actionId) => {
    setActions((prev) =>
      prev.map((a) => (a.id === actionId ? { ...a, completed: !a.completed } : a))
    );
  };

  return (
    <div className="investigation-page">
      {/* ---- Investigation Summary ---- */}
      <div className="investigation-summary">
        <div className="investigation-summary-header">
          <div>
            <span className="investigation-id">{inv.id}</span>
            <h1 className="investigation-title">{inv.title}</h1>
          </div>
          <span className={`badge ${getSeverityBadgeClass(inv.severity)}`}>{inv.severity}</span>
        </div>
        <div className="investigation-meta">
          <span className="investigation-meta-item">
            <HiOutlineUser /> {inv.assignee}
          </span>
          <span className="investigation-meta-item">
            <HiOutlineClock /> Created: {formatDateTime(inv.createdAt)}
          </span>
          <span className="investigation-meta-item">
            <HiOutlineComputerDesktop /> Assets: {inv.affectedAssets.join(', ')}
          </span>
          <span className="investigation-meta-item">
            <HiOutlineExclamationTriangle /> {inv.alertCount} Alerts
          </span>
          <span className={`badge ${inv.status === 'In Progress' ? 'badge-warning' : 'badge-success'}`}>
            {inv.status}
          </span>
        </div>
        <p className="investigation-description">{inv.summary}</p>
      </div>

      {/* ---- Attack Timeline ---- */}
      <div className="investigation-section">
        <h2 className="section-title"><HiOutlineClock /> Attack Timeline</h2>
        <Timeline events={mockTimeline} />
      </div>

      {/* ---- MITRE ATT&CK Mapping ---- */}
      <div className="investigation-section">
        <h2 className="section-title"><HiOutlineShieldCheck /> MITRE ATT&CK Mapping</h2>
        <div className="mitre-grid">
          {mockMITRETechniques.map((tech, idx) => (
            <MITRECard key={tech.id} technique={tech} delay={idx * 0.05} />
          ))}
        </div>
      </div>

      {/* ---- Indicators of Compromise ---- */}
      <div className="investigation-section">
        <h2 className="section-title"><HiOutlineFingerPrint /> Indicators of Compromise</h2>

        <div className="ioc-section">
          <div className="ioc-section-title"><HiOutlineGlobeAlt /> IP Addresses</div>
          <div className="ioc-list">
            {mockIOCs.ips.map((ioc, idx) => (
              <IOCCard key={ioc.value} ioc={ioc} delay={idx * 0.05} />
            ))}
          </div>
        </div>

        <div className="ioc-section">
          <div className="ioc-section-title"><HiOutlineLink /> Domains</div>
          <div className="ioc-list">
            {mockIOCs.domains.map((ioc, idx) => (
              <IOCCard key={ioc.value} ioc={ioc} delay={idx * 0.05} />
            ))}
          </div>
        </div>

        <div className="ioc-section">
          <div className="ioc-section-title"><HiOutlineLink /> URLs</div>
          <div className="ioc-list">
            {mockIOCs.urls.map((ioc, idx) => (
              <IOCCard key={ioc.value} ioc={ioc} delay={idx * 0.05} />
            ))}
          </div>
        </div>

        <div className="ioc-section">
          <div className="ioc-section-title"><HiOutlineHashtag /> SHA256 Hashes</div>
          <div className="ioc-list">
            {mockIOCs.sha256.map((ioc, idx) => (
              <IOCCard key={ioc.value} ioc={ioc} delay={idx * 0.05} />
            ))}
          </div>
        </div>

        <div className="ioc-section">
          <div className="ioc-section-title"><HiOutlineHashtag /> MD5 Hashes</div>
          <div className="ioc-list">
            {mockIOCs.md5.map((ioc, idx) => (
              <IOCCard key={ioc.value} ioc={ioc} delay={idx * 0.05} />
            ))}
          </div>
        </div>
      </div>

      {/* ---- AI Investigation Summary ---- */}
      <div className="investigation-section">
        <h2 className="section-title"><HiOutlineSparkles /> AI Investigation Summary</h2>
        <AISummaryPanel messages={mockAISummary} />
      </div>

      {/* ---- Recommended Actions ---- */}
      <div className="investigation-section">
        <h2 className="section-title"><HiOutlineListBullet /> Recommended Actions</h2>
        <div className="actions-list">
          {actions.map((action, idx) => (
            <div
              key={action.id}
              className={`action-item ${action.completed ? 'completed' : ''}`}
              onClick={() => toggleAction(action.id)}
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className={`action-checkbox ${action.completed ? 'checked' : ''}`}>
                {action.completed && <HiOutlineCheck />}
              </div>
              <span className="action-priority">
                <span className={`badge ${getSeverityBadgeClass(action.priority)}`}>
                  {action.priority}
                </span>
              </span>
              <span>{action.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
