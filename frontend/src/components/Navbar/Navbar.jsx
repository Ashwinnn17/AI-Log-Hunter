/* ===================================================
   Navbar Component
   Top navigation bar with search and actions
   =================================================== */
import { useLocation } from 'react-router-dom';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineCog6Tooth,
  HiOutlineBellAlert,
} from 'react-icons/hi2';
import { ROUTES, APP_NAME } from '../../utils/constants';
import './Navbar.css';

/** Map route paths to page titles */
const pageTitles = {
  [ROUTES.UPLOAD]:        'Upload Logs',
  [ROUTES.HUNT]:          'Threat Hunt',
  [ROUTES.INVESTIGATION]: 'Investigation',
  [ROUTES.ANALYTICS]:     'Analytics',
  [ROUTES.REPORTS]:       'Reports',
  [ROUTES.ABOUT]:         'About',
};

export default function Navbar() {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || APP_NAME;

  return (
    <header className="navbar">
      <span className="navbar-title">{pageTitle}</span>

      {/* Global Search */}
      <div className="navbar-search">
        <HiOutlineMagnifyingGlass className="navbar-search-icon" />
        <input
          type="text"
          className="navbar-search-input"
          placeholder="Search events, IOCs, investigations..."
        />
      </div>

      {/* Right actions */}
      <div className="navbar-actions">
        <div className="navbar-theme-indicator">
          <span className="navbar-theme-dot" />
          Dark
        </div>
        <button className="navbar-action-btn" title="Notifications" aria-label="Notifications">
          <HiOutlineBellAlert />
        </button>
        <button className="navbar-action-btn" title="Settings" aria-label="Settings">
          <HiOutlineCog6Tooth />
        </button>
      </div>
    </header>
  );
}
