import { BarChart, Bar, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';

const attackData = [
  { name: 'Credential Harvesting', count: 420 },
  { name: 'Business Email Compromise', count: 185 },
  { name: 'Malware Delivery', count: 310 },
  { name: 'Extortion / Sextortion', count: 95 },
  { name: 'Spear Phishing', count: 65 },
];

function ThreatIntel() {
  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-700/50">
        <div>
          <h1 className="text-3xl font-bold text-soft-white flex items-center gap-3">
            <span className="w-2 h-8 bg-alert-amber rounded-full inline-block"></span>
            Threat Intelligence
          </h1>
          <p className="text-slate-400 mt-2">Global attack vectors, target profiling, and high-level ecosystem metrics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-[#1e293b]/50 border border-slate-700/50 p-6 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold text-slate-300 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-alert-amber" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            Dominant Attack Vectors (30 Days)
          </h3>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attackData} layout="vertical" margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{fontSize: 12}} width={150} />
                <Tooltip 
                  cursor={{fill: '#334155', opacity: 0.4}}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} name="Caught Payloads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#1e293b]/50 border border-slate-700/50 p-6 rounded-2xl">
            <h4 className="text-slate-300 font-bold mb-4">Top Spoofed Entities</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b border-slate-700/50 pb-2">
                <span className="text-slate-400">Microsoft IT Support</span>
                <span className="text-alert-amber font-mono font-bold">24%</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-700/50 pb-2">
                <span className="text-slate-400">PayPal Security</span>
                <span className="text-alert-amber font-mono font-bold">18%</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-700/50 pb-2">
                <span className="text-slate-400">Internal HR Dept</span>
                <span className="text-alert-amber font-mono font-bold">15%</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Amazon Orders</span>
                <span className="text-alert-amber font-mono font-bold">11%</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1e293b]/50 border border-slate-700/50 p-6 rounded-2xl">
             <h4 className="text-slate-300 font-bold mb-4">Zero-Day Signals</h4>
             <p className="text-slate-400 text-sm leading-relaxed">
               PhishLens X successfully intercepted <strong className="text-white">42 novel payloads</strong> that bypassed standard proofpoint/mimecast filters. 
               This was largely attributed to the HuggingFace Semantic Engine identifying deceptive intent despite clean sender reputation histories.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ThreatIntel;
