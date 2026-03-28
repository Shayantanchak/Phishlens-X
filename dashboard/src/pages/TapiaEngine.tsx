import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const driftData = [
  { name: 'Monday', semantic: 94, structural: 88, combined: 92 },
  { name: 'Tuesday', semantic: 93, structural: 89, combined: 91 },
  { name: 'Wednesday', semantic: 95, structural: 91, combined: 94 },
  { name: 'Thursday', semantic: 88, structural: 89, combined: 89 },
  { name: 'Friday', semantic: 85, structural: 94, combined: 90 }, // Slight semantic drift
  { name: 'Saturday', semantic: 86, structural: 96, combined: 91 },
  { name: 'Sunday', semantic: 96, structural: 95, combined: 95 },
];

function TapiaEngine() {
  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-700/50">
        <div>
          <h1 className="text-3xl font-bold text-soft-white flex items-center gap-3">
            <span className="w-2 h-8 bg-cyber-blue rounded-full inline-block"></span>
            TAPIA Architecture
          </h1>
          <p className="text-slate-400 mt-2">Monitor model drift, engine health, and performance of the multi-engine AI processing queue.</p>
        </div>
        <div className="flex items-center gap-2 bg-[#1e293b] px-4 py-2 border border-slate-700/50 rounded-lg">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-sm font-semibold text-emerald-500">Engines Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#1e293b]/50 border border-slate-700/50 p-6 rounded-2xl shadow-lg">
          <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">HuggingFace NLP (Semantic)</h3>
          <div className="text-3xl font-bold text-soft-white mb-2">v4.31.0 <span className="text-emerald-500 text-sm font-semibold ml-2">Healthy</span></div>
          <p className="text-xs text-slate-500">Latency: 142ms <br/> Tokens Analyzed: 1.4M</p>
        </div>
        
        <div className="bg-[#1e293b]/50 border border-slate-700/50 p-6 rounded-2xl shadow-lg">
          <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">XGBoost API (Structural)</h3>
          <div className="text-3xl font-bold text-soft-white mb-2">v2.0.0 <span className="text-emerald-500 text-sm font-semibold ml-2">Healthy</span></div>
          <p className="text-xs text-slate-500">Latency: 45ms <br/> Live Trees: 50</p>
        </div>

        <div className="bg-[#1e293b]/50 border border-slate-700/50 p-6 rounded-2xl shadow-lg">
          <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">Fusion Scoring</h3>
          <div className="text-3xl font-bold text-cyber-blue mb-2">0.992 <span className="text-emerald-500 text-sm font-semibold ml-2">F1 Score</span></div>
          <p className="text-xs text-slate-500">Weights: 60% NLP / 40% XGB <br/> Retraining: Scheduled</p>
        </div>
      </div>

      <div className="bg-[#1e293b]/50 border border-slate-700/50 p-6 rounded-2xl shadow-xl">
        <h3 className="text-xl font-bold text-slate-300 mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 text-cyber-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"></path></svg>
          7-Day Model Drift & Efficacy Monitoring
        </h3>
        
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={driftData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSemantic" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorStructural" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{fontSize: 12}} />
              <YAxis domain={['dataMin - 5', 'dataMax + 5']} stroke="#94a3b8" tick={{fontSize: 12}} unit="%" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                itemStyle={{ color: '#e2e8f0' }}
              />
              <Area type="monotone" dataKey="semantic" stroke="#38bdf8" fillOpacity={1} fill="url(#colorSemantic)" name="NLP Semantic Efficacy" strokeWidth={3} />
              <Area type="monotone" dataKey="structural" stroke="#818cf8" fillOpacity={1} fill="url(#colorStructural)" name="XGBoost Structural Efficacy" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 text-sm text-slate-500 text-center">
          Continuous evaluation against annotated false-positives provided via Layer 7 feedback loops.
        </div>
      </div>
    </div>
  );
}

export default TapiaEngine;
