import { useState, useEffect } from 'react';

interface Threat {
  id: number;
  timestamp: string;
  verdict: string;
  confidence_score: number;
  threat_category: string;
  sender_email: string;
  subject: string;
  explainability_json: Record<string, number> | null;
}

function Quarantine() {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedThreat, setSelectedThreat] = useState<Threat | null>(null);

  useEffect(() => {
    const fetchThreats = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/v1/quarantine?limit=50');
        if (!response.ok) {
          throw new Error('Failed to fetch from backend');
        }
        const data = await response.json();
        setThreats(data);
      } catch (err: any) {
        setError(err.message || "Unable to connect to PhishLens API");
      } finally {
        setLoading(false);
      }
    };

    fetchThreats();
    const interval = setInterval(fetchThreats, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleRelease = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/v1/quarantine/${id}/release`, {
        method: 'POST'
      });
      if (response.ok) {
        // Remove locally from state
        setThreats(threats.filter(t => t.id !== id));
        if (selectedThreat?.id === id) setSelectedThreat(null);
      } else {
        alert("Failed to release threat.");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to Tapia API");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in relative">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-700/50">
        <div>
          <h1 className="text-3xl font-bold text-soft-white flex items-center gap-3">
            <span className="w-2 h-8 bg-threat-red rounded-full inline-block"></span>
            Quarantine Vault
          </h1>
          <p className="text-slate-400 mt-2">Manage intercepted emails, review payloads manually, and analyze TAPIA layer 5 explainability metrics.</p>
        </div>
        <button className="px-4 py-2 bg-threat-red hover:bg-red-600 text-white font-semibold rounded-lg shadow-lg shadow-threat-red/20 transition-all duration-200">
          Purge Vault
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-700/50 bg-[#1e293b]/50 shadow-xl">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-[#0f172a]/80 text-xs uppercase font-semibold text-slate-300">
            <tr>
              <th scope="col" className="px-6 py-4">Threat Level</th>
              <th scope="col" className="px-6 py-4">Confidence</th>
              <th scope="col" className="px-6 py-4">Sender ID</th>
              <th scope="col" className="px-6 py-4">Subject Vector</th>
              <th scope="col" className="px-6 py-4">Timestamp</th>
              <th scope="col" className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {loading && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                  <div className="flex justify-center items-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-slate-500 border-t-transparent animate-spin"></div>
                    Connecting to TAPIA Engine Core...
                  </div>
                </td>
              </tr>
            )}
            
            {error && !loading && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-red-400">
                  <p className="font-semibold mb-1">Backend Connection Failed</p>
                  <p className="text-xs text-red-400/70">{error}. Ensure uvicorn is running on port 8000.</p>
                </td>
              </tr>
            )}

            {!loading && !error && threats.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-800/50 text-slate-400 mb-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  </div>
                  <p className="text-slate-300 font-medium text-lg">Vault is Empty</p>
                  <p className="text-slate-500">No malicious payloads have been intercepted yet.</p>
                </td>
              </tr>
            )}

            {!loading && !error && threats.map((threat) => (
              <tr key={threat.id} className={`hover:bg-slate-800/50 transition-colors ${selectedThreat?.id === threat.id ? 'bg-slate-800/50' : ''}`}>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-threat-red/10 px-2.5 py-0.5 text-xs font-medium text-threat-red border border-threat-red/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-threat-red custom-pulse"></span>
                    {threat.threat_category}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="w-full bg-slate-800 rounded-full h-1.5 mb-1 mt-1">
                    <div className="bg-gradient-to-r from-red-500 to-threat-red h-1.5 rounded-full" style={{ width: `${Math.min(100, (threat.confidence_score * 100))}%` }}></div>
                  </div>
                  <span className="text-xs font-mono text-slate-500">{(threat.confidence_score * 100).toFixed(1)}% AI CI</span>
                </td>
                <td className="px-6 py-4 font-mono text-slate-300 max-w-[200px] truncate" title={threat.sender_email}>{threat.sender_email}</td>
                <td className="px-6 py-4 text-slate-300 max-w-[300px] truncate" title={threat.subject}>{threat.subject}</td>
                <td className="px-6 py-4 text-slate-500 text-xs">{formatDate(threat.timestamp)}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => setSelectedThreat(threat)} className="text-cyber-blue hover:text-blue-400 font-medium mr-3 text-sm transition-colors">Inspect Signals</button>
                  <button onClick={() => handleRelease(threat.id)} className="text-emerald-500 hover:text-emerald-400 font-medium text-sm transition-colors">Release safely</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Layer 5: Explainability Slide-Over Panel */}
      {selectedThreat && (
        <div className="fixed inset-y-0 right-0 w-96 bg-[#0f172a] shadow-2xl border-l border-slate-700/50 transform transition-transform z-50 overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-soft-white">Layer 5 Analysis</h2>
              <button 
                onClick={() => setSelectedThreat(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider mb-2">Subject Flagged</p>
                <p className="text-slate-200 font-medium">{selectedThreat.subject}</p>
                <div className="mt-3 text-xs text-slate-400">Sender: <span className="font-mono text-threat-red">{selectedThreat.sender_email}</span></div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-300 mb-3 border-b border-slate-700/50 pb-2">HuggingFace Semantic Engine</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">NLP Suspicion Score</span>
                    <span className={`font-mono font-medium ${selectedThreat.explainability_json?.semantic_confidence && selectedThreat.explainability_json.semantic_confidence > 70 ? 'text-threat-red' : 'text-slate-300'}`}>
                      {selectedThreat.explainability_json?.semantic_confidence ?? 0}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div className="bg-cyber-blue h-1.5 rounded-full" style={{ width: `${selectedThreat.explainability_json?.semantic_confidence ?? 0}%` }}></div>
                  </div>
                  <p className="text-xs text-slate-500">Analyzed token sequences for deceptive intent, urgency, and credential harvesting vocabulary.</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-300 mb-3 border-b border-slate-700/50 pb-2">XGBoost Structural Engine</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center text-sm mb-1">
                      <span className="text-slate-400">Heuristic Anomaly Index</span>
                      <span className="font-mono font-medium text-alert-amber">
                        {selectedThreat.explainability_json?.structural_heuristics ?? 0}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1.5">
                      <div className="bg-alert-amber h-1.5 rounded-full" style={{ width: `${selectedThreat.explainability_json?.structural_heuristics ?? 0}%` }}></div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#1e293b]/50 p-3 rounded-lg border border-slate-700/50">
                      <div className="text-slate-500 mb-1">URL Risk</div>
                      <div className={`font-mono font-semibold ${selectedThreat.explainability_json?.url_risk_index && selectedThreat.explainability_json.url_risk_index > 50 ? 'text-threat-red' : 'text-emerald-400'}`}>
                        {selectedThreat.explainability_json?.url_risk_index ?? 0}%
                      </div>
                    </div>
                    <div className="bg-[#1e293b]/50 p-3 rounded-lg border border-slate-700/50">
                      <div className="text-slate-500 mb-1">Domain Trust</div>
                      <div className="font-mono font-semibold text-slate-300">
                        {selectedThreat.explainability_json?.contextual_trust ?? 0}/100
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">Evaluated link density, freemail sender reputation, and structural abnormalities.</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-700/50">
                <p className="text-xs text-slate-500 leading-relaxed italic">
                  TAPIA Architecture automatically fuses these disparate signals to output a single confidence score, rendering rapid SOC analyst decisions possible.
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Backdrop for Slide-over */}
      {selectedThreat && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setSelectedThreat(null)}
        ></div>
      )}

      <style>{`
        .custom-pulse {
          animation: customPulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes customPulse {
          0%, 100% { opacity: 1; outline: 3px solid rgba(239, 68, 68, 0.4); }
          50% { opacity: .3; outline: 1px solid rgba(239, 68, 68, 0.1); }
        }
      `}</style>
    </div>
  );
}

export default Quarantine;
