import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import OceanNavbar from './navbar';
import Sidebar from './Sidebar';

export default function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const hideNavbarRoutes = ['/set-password', '/change-password'];
  const showNavbar = !hideNavbarRoutes.includes(location.pathname);

  return (
    <div className="relative min-h-screen bg-gray-50">
      {showNavbar && <OceanNavbar onMenuClick={toggleSidebar} isSidebarOpen={isSidebarOpen} />}
      <div className="flex">
        <Sidebar isSidebarOpen={isSidebarOpen} onMenuClick={toggleSidebar} />
        <main
          className={`
            flex-1 transition-all duration-300 ease-in-out
            ${isSidebarOpen ? 'ml-0 md:ml-64' : 'ml-0 md:ml-20'}
          `}
        >
          <div className="">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}