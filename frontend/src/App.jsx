/* ===================================================
   App — Root component with React Router
   =================================================== */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import UploadLogs from './pages/UploadLogs/UploadLogs';
import ThreatHunt from './pages/ThreatHunt/ThreatHunt';
import AIHunt from './pages/AIHunt/AIHunt';
import Investigation from './pages/Investigation/Investigation';
import Analytics from './pages/Analytics/Analytics';
import Reports from './pages/Reports/Reports';
import About from './pages/About/About';
import { ROUTES } from './utils/constants';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path={ROUTES.UPLOAD}        element={<UploadLogs />} />
          <Route path={ROUTES.HUNT}          element={<ThreatHunt />} />
          <Route path={ROUTES.AI_HUNT}       element={<AIHunt />} />
          <Route path={ROUTES.INVESTIGATION} element={<Investigation />} />
          <Route path={ROUTES.ANALYTICS}     element={<Analytics />} />
          <Route path={ROUTES.REPORTS}       element={<Reports />} />
          <Route path={ROUTES.ABOUT}         element={<About />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
