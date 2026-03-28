
import { Outlet, Link, useLocation } from 'react-router-dom';

function Layout() {
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-deep-navy via-[#0f2040] to-deep-navy font-sans text-slate-300 flex flex-col">
      <nav className="border-b border-slate-700/50 bg-[#1e293b]/70 backdrop-blur-md sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-teal-signal drop-shadow-sm transition-transform hover:scale-105">
                PhishLens X
              </Link>
            </div>
            <div className="hidden md:flex space-x-6">
              <Link to="/threat-intel" className={`px-3 py-2 rounded-md text-sm font-semibold transition-all duration-300 ${isActive('/threat-intel') ? 'text-alert-amber bg-alert-amber/10' : 'text-slate-300 hover:text-alert-amber hover:bg-slate-800/50'}`}>Threat Intel</Link>
              <Link to="/tapia-engine" className={`px-3 py-2 rounded-md text-sm font-semibold transition-all duration-300 ${isActive('/tapia-engine') ? 'text-cyber-blue bg-cyber-blue/10' : 'text-slate-300 hover:text-cyber-blue hover:bg-slate-800/50'}`}>TAPIA Engine</Link>
              <Link to="/quarantine" className={`px-3 py-2 rounded-md text-sm font-semibold transition-all duration-300 ${isActive('/quarantine') ? 'text-threat-red bg-threat-red/10' : 'text-slate-300 hover:text-threat-red hover:bg-slate-800/50'}`}>Quarantine</Link>
            </div>
          </div>
        </div>
      </nav>
      
      <main className="flex-grow w-full h-full relative">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
