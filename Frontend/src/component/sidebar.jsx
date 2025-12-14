import React, { useEffect } from 'react';
import { Home, Search, GitCompare, Bell, Newspaper, Database, Menu, Folder, Radar } from 'lucide-react';
import Logo from '../Assets/Oceanlogo2.svg';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { Link } from 'react-router';
import { useLocation } from 'react-router';
import { useTranslation } from "react-i18next";


const SidebarLink = ({ icon: Icon, text, active, isOpen, to }) => (
  <Link
    to={to}
    className={`
      relative flex items-center h-10 md:h-14 text-gray-400 transition-all duration-300 group
      ${isOpen ? 'px-6' : 'px-0 justify-center w-full'}
      ${!active && 'hover:bg-white/5'}
    `}
  >
    
    {active && (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] bg-cyan-400 rounded-r-full shadow-[0_0_12px_rgba(34,211,238,0.8)] z-20" />

        <div
          className="absolute left-0 top-0 bottom-0 w-64 bg-gradient-to-r from-cyan-500/20 via-cyan-500/5 to-transparent blur-[2px]"
          style={{ clipPath: 'polygon(0 20%, 100% 0, 100% 100%, 0 80%)' }}
        />
      </div>
    )}

    <div className={`
      relative z-10 flex items-center
      ${isOpen ? 'w-full' : 'justify-center'}
    `}>
      <Icon className={`
        flex-shrink-0 w-5 h-5 transition-all duration-300
        ${active ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'text-gray-500 group-hover:text-cyan-200'}
        ${isOpen ? 'mr-4' : 'mx-auto'}
      `} />

      {isOpen && (
        <span className={`
          text-sm font-medium transition-colors duration-300 whitespace-nowrap
          ${active ? 'text-white' : 'text-gray-400 group-hover:text-white'}
        `}>
          {text}
        </span>
      )}
    </div>
  </Link>
);

export default function Sidebar({ isSidebarOpen, onMenuClick }) {
  const location = useLocation();

  const { t } = useTranslation();
  const currentPath = location.pathname;

  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      mirror: false,
      disable: false,
    });
  }, []);

  useEffect(() => {
    AOS.refresh();
  }, [isSidebarOpen]);

  return (
    <aside
      className={`
        fixed top-0 left-0 h-[100dvh] md:h-screen overflow-y-auto
        bg-[#013D47] border-r border-white/5
        text-white shadow-2xl z-50 transition-all duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 w-64 md:w-20'}
      `}
    >
      
      <div className={`
        relative flex items-center border-b border-white/5
        transition-all duration-300
        ${isSidebarOpen ? 'h-20 px-6 justify-start' : 'h-20 px-0 justify-center'}
      `}
      >
        <div className={`flex items-center ${isSidebarOpen ? 'gap-3 w-full' : 'justify-center w-full'}`}>
          <button
            onClick={onMenuClick}
            className={`
              p-2 rounded-lg transition-all duration-300 
              hover:bg-white/5 text-gray-400 hover:text-white
              ${!isSidebarOpen && 'absolute z-20'}
            `}
            aria-label="Toggle sidebar"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0 hidden'}`}>
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-md" />
              <img
                src={Logo}
                alt="OceanIQ Logo"
                className="relative z-10 w-8 h-8"
              />
            </div>

            <div className="flex flex-col whitespace-nowrap">
              <span className="text-xl font-bold tracking-wide">
                <span className="text-white">CEAN</span>
                <span className="text-cyan-400">IQ</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <nav className="relative flex flex-col h-[calc(100%-5rem)] py-6">
        <div className="flex-1 space-y-1 md:space-y-2">
          <SidebarLink
            icon={Home}
            text={t("home")}
            isOpen={isSidebarOpen}
            to="/"
            active={currentPath === '/'}
          />
          <SidebarLink
            icon={Search}
            text={t("search")}
            isOpen={isSidebarOpen}
            to="/search"
            active={currentPath === '/search'}
          />
          <SidebarLink
            icon={GitCompare}
            text={t("comparison")}
            isOpen={isSidebarOpen}
            to="/comparison"
            active={currentPath === '/comparison'}
          />
     
          <SidebarLink
            icon={Newspaper}
            text={t("news_updates")}
            isOpen={isSidebarOpen}
            to="/news&update"
            active={currentPath === '/news&update'}
          />
          <SidebarLink
            icon={Folder}
            text="Saved Workspaces"
            isOpen={isSidebarOpen}
            to="/workspaces"
            active={currentPath === '/workspaces'}
          />
          <SidebarLink
            icon={Radar}
            text="Float Tracker"
            isOpen={isSidebarOpen}
            to="/tracker"
            active={currentPath === '/tracker'}
          />
        </div>

        <div className="mt-auto">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className={`
            flex items-center py-6 transition-all duration-300
            ${isSidebarOpen ? 'px-6' : 'px-0 justify-center'}
          `}>
            <Database className={`
              flex-shrink-0 w-5 h-5 text-cyan-500/60
              ${isSidebarOpen ? 'mr-3' : 'mx-auto'}
            `} />

            {isSidebarOpen && (
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider font-medium text-gray-500">Last Updated</span>
                <span className="text-xs font-medium text-gray-300">
                  {new Date().toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
              </div>
            )}
          </div>
        </div>
      </nav >
    </aside >
  );
}
