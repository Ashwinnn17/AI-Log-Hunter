/* ===================================================
   Layout Component
   Wraps Sidebar + Navbar + routed content
   =================================================== */
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import Navbar from '../Navbar/Navbar';
import './Layout.css';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />
      <div className="layout-main-wrapper">
        <Navbar />
        <main className="layout-main">
          <div className="layout-container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
