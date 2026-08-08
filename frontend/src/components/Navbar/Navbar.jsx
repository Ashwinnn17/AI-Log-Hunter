/* ===================================================
   Navbar Component
   Top navigation bar showing the current page title
   =================================================== */
import { useLocation } from 'react-router-dom';
import { ROUTES, APP_NAME } from '../../utils/constants';
import './Navbar.css';

/** Map route paths to page titles */
const pageTitles = {
  [ROUTES.UPLOAD]:        'Upload Logs',
  [ROUTES.HUNT]:          'Threat Hunt',
  [ROUTES.AI_HUNT]:       'AI Hunt',
  [ROUTES.INVESTIGATION]: 'Investigation',
  [ROUTES.ANALYTICS]:     'Analytics',
  [ROUTES.REPORTS]:       'Reports',
};

export default function Navbar() {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || APP_NAME;

  return (
    <header className="navbar">
      <span className="navbar-title">{pageTitle}</span>
    </header>
  );
}
