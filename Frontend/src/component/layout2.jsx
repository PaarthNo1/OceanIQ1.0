import React, { useState } from 'react';
import { Outlet } from 'react-router';
import Sidebar from './Sidebar'; 
export default function SidebarLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="relative min-h-screen bg-gray-50">

      <div className="flex">
        
        <Sidebar isSidebarOpen={isSidebarOpen} onMenuClick={toggleSidebar} />

        <main
          className={`
            flex-1 transition-all duration-300 ease-in-out
            ${isSidebarOpen ? 'ml-64' : 'ml-20'}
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