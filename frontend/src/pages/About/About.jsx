/* ===================================================
   About Page
   Project overview, tech stack, features, version info
   =================================================== */
import {
  HiOutlineInformationCircle,
  HiOutlineSquares2X2,
  HiOutlineCpuChip,
  HiOutlineCheckCircle,
  HiOutlineTag,
  HiOutlineUser,
  HiOutlineShieldCheck,
  HiOutlineCommandLine,
  HiOutlineChartBar,
  HiOutlineDocumentText,
  HiOutlineSparkles,
  HiOutlineCloudArrowUp,
  HiOutlineMagnifyingGlass,
  HiOutlineFingerPrint,
} from 'react-icons/hi2';
import { APP_NAME, APP_VERSION, APP_TAGLINE } from '../../utils/constants';
import './About.css';

const techStack = [
  { name: 'React', desc: 'UI Framework', icon: HiOutlineCpuChip },
  { name: 'Vite', desc: 'Build Tool', icon: HiOutlineCommandLine },
  { name: 'React Router', desc: 'Client Routing', icon: HiOutlineSquares2X2 },
  { name: 'Recharts', desc: 'Data Visualization', icon: HiOutlineChartBar },
  { name: 'Axios', desc: 'HTTP Client', icon: HiOutlineCloudArrowUp },
  { name: 'React Icons', desc: 'Icon Library', icon: HiOutlineSparkles },
];

const features = [
  'AI-powered threat investigation summaries',
  'Drag-and-drop Windows Event Log upload',
  'Natural language threat hunting queries',
  'MITRE ATT&CK technique mapping',
  'Interactive attack timeline visualization',
  'Indicator of Compromise management',
  'Comprehensive analytics dashboards',
  'Automated report generation and export',
  'Real-time event search and filtering',
  'Dark theme optimized for SOC analysts',
];

export default function About() {
  return (
    <div className="about-page">
      <h1>About {APP_NAME}</h1>
      <p className="about-page-subtitle">{APP_TAGLINE}</p>

      {/* Project Overview */}
      <div className="about-section">
        <h2><HiOutlineInformationCircle /> Project Overview</h2>
        <p className="about-text">
          {APP_NAME} is an enterprise-grade AI-powered security platform designed to help SOC analysts
          and threat hunters investigate Windows Event Logs and Sysmon telemetry data. By combining
          advanced log analysis with artificial intelligence, {APP_NAME} enables rapid threat detection,
          investigation, and response workflows.
        </p>
        <p className="about-text">
          The platform processes Windows security events (Event IDs 4624, 4625, 4688), Sysmon events
          (Process Creation, Network Connection, Registry Modification, DNS Query), and correlates
          findings against the MITRE ATT&CK framework to provide actionable threat intelligence.
        </p>
      </div>

      {/* Architecture Diagram Placeholder */}
      <div className="about-section">
        <h2><HiOutlineSquares2X2 /> Architecture</h2>
        <div className="about-architecture-placeholder">
          <HiOutlineSquares2X2 style={{ fontSize: 48, marginBottom: 12 }} />
          <div>Architecture Diagram</div>
          <div style={{ marginTop: 8 }}>React Frontend → REST API → AI Engine → SIEM Data Store</div>
        </div>
      </div>

      {/* Technology Stack */}
      <div className="about-section">
        <h2><HiOutlineCpuChip /> Technology Stack</h2>
        <div className="about-tech-grid">
          {techStack.map((tech) => {
            const Icon = tech.icon;
            return (
              <div key={tech.name} className="about-tech-card">
                <div className="about-tech-icon"><Icon /></div>
                <div>
                  <div className="about-tech-name">{tech.name}</div>
                  <div className="about-tech-desc">{tech.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Features */}
      <div className="about-section">
        <h2><HiOutlineCheckCircle /> Features</h2>
        <div className="about-features-list">
          {features.map((feature, idx) => (
            <div key={idx} className="about-feature-item">
              <span className="about-feature-icon"><HiOutlineCheckCircle /></span>
              {feature}
            </div>
          ))}
        </div>
      </div>

      {/* Version Information */}
      <div className="about-section">
        <h2><HiOutlineTag /> Version Information</h2>
        <table className="about-version-table">
          <tbody>
            <tr><td>Version</td><td>{APP_VERSION}</td></tr>
            <tr><td>Build</td><td>2026.07.04</td></tr>
            <tr><td>Platform</td><td>Web (Desktop-first)</td></tr>
            <tr><td>License</td><td>Enterprise</td></tr>
            <tr><td>Environment</td><td>Development</td></tr>
          </tbody>
        </table>
      </div>

      {/* Developer Information */}
      <div className="about-section">
        <h2><HiOutlineUser /> Developer Information</h2>
        <div className="about-developer">
          <div className="about-developer-avatar">TL</div>
          <div className="about-developer-info">
            <h3>{APP_NAME} Development Team</h3>
            <p>Security Engineering • AI Research • Frontend Development</p>
          </div>
        </div>
      </div>
    </div>
  );
}
