
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-8 overflow-hidden">
      
      {/* Background Glow Effect */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-cyber-blue opacity-20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-teal-signal opacity-10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="z-10 text-center max-w-3xl mb-16">
        <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-teal-signal mb-6 tracking-tight drop-shadow-lg">
          System Overview
        </h1>
        <p className="text-lg md:text-xl text-slate-300 font-light max-w-2xl mx-auto">
          Intelligent phishing defense powered by the <span className="font-semibold text-soft-white">TAPIA</span> multi-engine architecture. Select a module below to begin.
        </p>
      </div>
      
      <div className="z-10 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
        
        {/* Card 1 */}
        <Link to="/threat-intel" className="group relative bg-[#1e293b]/70 backdrop-blur-md p-8 rounded-2xl border border-slate-700/50 hover:border-alert-amber/50 transition-all duration-300 hover:shadow-[0_0_30px_-5px_#F59E0B40] hover:-translate-y-1 block text-left">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-alert-amber/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
          <div className="relative">
            <div className="mb-4 inline-flex items-center justify-center w-12 h-12 rounded-lg bg-alert-amber/10 text-alert-amber ring-1 ring-alert-amber/20">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h2 className="text-soft-white text-xl font-bold mb-3">Threat Intelligence</h2>
            <p className="text-sm text-slate-400 leading-relaxed">Monitor active phishing campaigns and zero-day email threats streaming into the ecosystem.</p>
          </div>
        </Link>

        {/* Card 2 */}
        <Link to="/tapia-engine" className="group relative bg-[#1e293b]/70 backdrop-blur-md p-8 rounded-2xl border border-slate-700/50 hover:border-cyber-blue/50 transition-all duration-300 hover:shadow-[0_0_30px_-5px_#2563EB40] hover:-translate-y-1 block text-left">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-cyber-blue/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
          <div className="relative">
            <div className="mb-4 inline-flex items-center justify-center w-12 h-12 rounded-lg bg-cyber-blue/10 text-cyber-blue ring-1 ring-cyber-blue/20">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
            </div>
            <h2 className="text-soft-white text-xl font-bold mb-3">TAPIA Engine</h2>
            <p className="text-sm text-slate-400 leading-relaxed">Deep-dive into TriSecure Adaptive Phishing Intelligence Architecture multi-engine confidence flags.</p>
          </div>
        </Link>

        {/* Card 3 */}
        <Link to="/quarantine" className="group relative bg-[#1e293b]/70 backdrop-blur-md p-8 rounded-2xl border border-slate-700/50 hover:border-threat-red/50 transition-all duration-300 hover:shadow-[0_0_30px_-5px_#DC262640] hover:-translate-y-1 block text-left">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-threat-red/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
          <div className="relative">
             <div className="mb-4 inline-flex items-center justify-center w-12 h-12 rounded-lg bg-threat-red/10 text-threat-red ring-1 ring-threat-red/20">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
            <h2 className="text-soft-white text-xl font-bold mb-3">Quarantine Action</h2>
            <p className="text-sm text-slate-400 leading-relaxed">Review intercepted communications, tune false-positive parameters, and secure your email perimeter.</p>
          </div>
        </Link>

      </div>
    </div>
  );
}

export default Home;
