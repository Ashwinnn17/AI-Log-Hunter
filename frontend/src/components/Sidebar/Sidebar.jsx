/* ===================================================
   Sidebar Component
   Persistent left navigation with app branding
   =================================================== */
import { NavLink, useLocation } from 'react-router-dom';
import {
  HiOutlineCloudArrowUp,
  HiOutlineMagnifyingGlass,
  HiOutlineSparkles,
  HiOutlineChartBarSquare,
  HiOutlineDocumentText,
  HiOutlineInformationCircle,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineShieldCheck,
} from 'react-icons/hi2';
import { ROUTES, APP_NAME } from '../../utils/constants';
import './Sidebar.css';

const navItems = [
  { path: ROUTES.UPLOAD,    label: 'Upload Logs',  icon: HiOutlineCloudArrowUp },
  { path: ROUTES.HUNT,      label: 'Threat Hunt',  icon: HiOutlineMagnifyingGlass },
  { path: ROUTES.AI_HUNT,   label: 'AI Hunt',      icon: HiOutlineSparkles },
  { path: ROUTES.ANALYTICS, label: 'Analytics',    icon: HiOutlineChartBarSquare },
  { path: ROUTES.REPORTS,   label: 'Reports',      icon: HiOutlineDocumentText },
  { path: ROUTES.ABOUT,     label: 'About',        icon: HiOutlineInformationCircle },
];

export default function Sidebar({ isOpen, onToggle }) {
  const location = useLocation();

  return (
    <>
      {/* Mobile hamburger toggle */}
      <button className="sidebar-toggle" onClick={onToggle} aria-label="Toggle sidebar">
        {isOpen ? <HiOutlineXMark /> : <HiOutlineBars3 />}
      </button>

      {/* Mobile overlay backdrop */}
      <div
        className={`sidebar-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onToggle}
      />

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        {/* Brand logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <HiOutlineShieldCheck />
          </div>
          <div className="sidebar-logo-text">
            <h2>{APP_NAME}</h2>
            <span>Threat Hunting</span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Main Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            // For the root path, only match exact
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => { if (window.innerWidth <= 768) onToggle(); }}
              >
                <span className="sidebar-link-icon"><Icon /></span>
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer status */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-status">
            <span className="sidebar-status-dot" />
            System Online
          </div>
        </div>
      </aside>
    </>
  );
}
