
import React, { useState } from 'react';
import { MOCK_AGENTS } from '../constants';
import { AgentConfig } from '../types';

const AgenticAiPLM: React.FC<{ isDarkMode?: boolean }> = ({ isDarkMode }) => {
  const [agents, setAgents] = useState<AgentConfig[]>(MOCK_AGENTS);
  const [activeView, setActiveView] = useState<'kpi' | 'orchestration' | 'onboarding' | 'safety'>('kpi');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const toggleAgent = (id: string) => {
    setIsProcessing(id);
    setTimeout(() => {
      setAgents(prev => prev.map(ag => {
        if (ag.id === id) {
          return { ...ag, status: ag.status === 'active' ? 'closed' : 'active' };
        }
        return ag;
      }));
      setIsProcessing(null);
    }, 1500);
  };

  const isDark = isDarkMode;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className={`text-3xl font-black tracking-tight ${isDark ? 'text-blue-50' : 'text-slate-800'} uppercase italic`}>AgenticAi PLM</h2>
          <p className="text-slate-500 font-medium">Platform Lifecycle Management for Autonomous Medical Agents.</p>
        </div>
        <div className={`flex p-1 rounded-2xl shadow-xl overflow-x-auto border ${isDark ? 'bg-white/10 border-blue-800/30 backdrop-blur-md' : 'bg-slate-100 border-slate-200'}`}>
          {['kpi', 'orchestration', 'onboarding', 'safety'].map(view => (
            <button 
              key={view}
              onClick={() => setActiveView(view as any)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeView === view ? 'bg-amber-500 text-white shadow-lg' : (isDark ? 'text-blue-300/60 hover:text-amber-400' : 'text-slate-600 hover:text-amber-500')}`}
            >
              {view === 'kpi' ? 'Platform KPIs' : view}
            </button>
          ))}
        </div>
      </header>

      {activeView === 'kpi' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: 'Active Agent Population', val: agents.filter(a => a.status === 'active').length.toString(), unit: 'UNITS', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                { label: 'Platform Success Rate', val: '99.2%', unit: 'ACCURACY', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
                { label: 'Safety Integrity Level', val: 'SIL 4', unit: 'CERTIFIED', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944' },
                { label: 'Lifecycle Latency', val: '1.2ms', unit: 'SYNC', icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' }
              ].map((stat, i) => (
                <div key={i} className="p-8 rounded-[2.5rem] bg-[#23324a] border border-blue-800 shadow-xl group">
                   <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} /></svg>
                   </div>
                   <p className="text-[10px] font-black text-blue-300/40 uppercase tracking-widest mb-2">{stat.label}</p>
                   <div className="flex items-baseline gap-3">
                      <span className="text-4xl font-black text-blue-50">{stat.val}</span>
                      <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest">{stat.unit}</span>
                   </div>
                </div>
              ))}
           </div>
           <div className="p-8 rounded-[2.5rem] bg-slate-900 border border-blue-800 shadow-2xl relative overflow-hidden group">
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl transition-transform group-hover:scale-150"></div>
              <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-6">Real-time Safety Telemetry</h4>
              <div className="space-y-6">
                 {agents.map(ag => (
                   <div key={ag.id} className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase">
                         <span className="text-blue-50">{ag.name}</span>
                         <span className="text-emerald-500">{ag.safetyScore}%</span>
                      </div>
                      <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                         <div className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" style={{ width: `${ag.safetyScore}%` }}></div>
                      </div>
                   </div>
                 ))}
              </div>
              <div className="mt-10 pt-6 border-t border-white/5">
                 <p className="text-[9px] text-slate-500 leading-relaxed font-medium italic">
                   "Core PLM sensors detect 0.0% biometric drift across all active agent nodes."
                 </p>
              </div>
           </div>
        </div>
      )}

      {activeView === 'orchestration' && (
        <div className="grid grid-cols-1 gap-6 animate-in slide-in-from-right-4 duration-500">
           {agents.map(ag => (
             <div key={ag.id} className="p-8 rounded-[2.5rem] bg-[#23324a] border border-blue-800 shadow-xl flex flex-col md:flex-row gap-8 items-start md:items-center group">
                <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-2xl transition-transform group-hover:scale-105 ${ag.status === 'active' ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-slate-800 text-slate-500'}`}>
                   <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                   <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-xl font-black text-blue-50 italic tracking-tighter truncate">{ag.name}</h4>
                      <span className={`px-2.5 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${ag.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-900 text-slate-500'}`}>
                         {ag.status}
                      </span>
                   </div>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div><p className="text-[9px] font-black text-blue-300/30 uppercase mb-1">Scope</p><p className="text-[11px] font-bold text-blue-300">{ag.scope.join(', ')}</p></div>
                      <div><p className="text-[9px] font-black text-blue-300/30 uppercase mb-1">MCP Contexts</p><p className="text-[11px] font-bold text-blue-300">{ag.mcpContexts.join(', ')}</p></div>
                      <div className="col-span-2"><p className="text-[9px] font-black text-blue-300/30 uppercase mb-1">API Anchor</p><p className="text-[10px] font-mono text-emerald-400/70 truncate">{ag.apiEndpoint}</p></div>
                   </div>
                </div>
                <div className="flex gap-4 shrink-0 w-full md:w-auto">
                   <button 
                    onClick={() => toggleAgent(ag.id)}
                    disabled={isProcessing === ag.id}
                    className={`flex-1 md:flex-none px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-2xl transition-all flex items-center justify-center gap-3 ${
                      ag.status === 'active' 
                        ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white' 
                        : 'bg-emerald-500 text-white hover:bg-emerald-600'
                    } disabled:opacity-50`}
                   >
                      {isProcessing === ag.id ? (
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      ) : (
                        ag.status === 'active' ? 'Close Action' : 'Start Agent'
                      )}
                   </button>
                   <button className="p-3 rounded-2xl bg-white/5 text-blue-400 border border-white/5 hover:bg-white/10 transition-all">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                   </button>
                </div>
             </div>
           ))}
        </div>
      )}

      {activeView === 'onboarding' && (
        <div className="max-w-2xl mx-auto bg-[#23324a] rounded-[3rem] p-12 border border-blue-800 shadow-2xl animate-in zoom-in-95 duration-500">
           <h3 className="text-2xl font-black text-blue-50 uppercase italic tracking-tighter mb-2">Agent On-boarding</h3>
           <p className="text-blue-300/40 text-sm font-medium mb-10">Initialize a new autonomous node in the NEXIS cluster.</p>
           
           <form className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-blue-300/30 uppercase tracking-widest ml-1">Identity Tag</label>
                    <input type="text" placeholder="e.g. Sentinel-4" className="w-full bg-slate-950 border border-blue-800 rounded-2xl px-6 py-4 text-blue-50 outline-none focus:ring-2 focus:ring-amber-500/20" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-blue-300/30 uppercase tracking-widest ml-1">Core Class</label>
                    <select className="w-full bg-slate-950 border border-blue-800 rounded-2xl px-6 py-4 text-blue-50 outline-none">
                       <option>Clinical Reasoning</option>
                       <option>Logistics Optimization</option>
                       <option>Cyber-Security</option>
                    </select>
                 </div>
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-blue-300/30 uppercase tracking-widest ml-1">Scope Definition (CSV)</label>
                 <input type="text" placeholder="EHR_AUDIT, SYMPTOM_SYNTH..." className="w-full bg-slate-950 border border-blue-800 rounded-2xl px-6 py-4 text-blue-50 outline-none" />
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-blue-300/30 uppercase tracking-widest ml-1">MCP Anchor Contexts</label>
                 <textarea rows={3} placeholder="Patient-Safety-V4, Regional-Logistics-DB" className="w-full bg-slate-950 border border-blue-800 rounded-2xl px-6 py-4 text-blue-50 outline-none resize-none"></textarea>
              </div>
              <button type="submit" className="w-full py-5 bg-amber-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl hover:bg-amber-600 transition-all mt-6">Commit Node to Neural Registry</button>
           </form>
        </div>
      )}

      {activeView === 'safety' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="p-10 rounded-[3rem] bg-[#23324a] border border-blue-800 shadow-2xl relative overflow-hidden group">
              <div className="absolute -right-8 -top-8 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl transition-transform group-hover:scale-150"></div>
              <h4 className="text-xl font-black text-blue-50 italic mb-10">Neural Certifications</h4>
              <div className="space-y-6">
                 {[
                   { name: 'ISO/IEC 42001 (AI Governance)', status: 'Certified', date: '2023-11-20' },
                   { name: 'NIST AI Risk Framework', status: 'Aligned', date: '2024-01-15' },
                   { name: 'HIPAA Bio-Neural Privacy', status: 'Compliant', date: '2023-12-01' }
                 ].map(cert => (
                   <div key={cert.name} className="flex items-center justify-between p-5 rounded-2xl bg-slate-950/50 border border-blue-900/50 group/cert">
                      <div>
                         <p className="text-sm font-bold text-blue-50 group-hover/cert:text-amber-400 transition-colors">{cert.name}</p>
                         <p className="text-[10px] text-blue-300/40 uppercase font-black tracking-tighter mt-1">Verified: {cert.date}</p>
                      </div>
                      <span className="px-3 py-1 bg-emerald-500/20 text-emerald-500 text-[9px] font-black uppercase rounded-lg border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]">✓ {cert.status}</span>
                   </div>
                 ))}
              </div>
           </div>
           <div className="flex flex-col gap-8">
              <div className="p-8 rounded-[2.5rem] bg-slate-900 border border-rose-900/40 shadow-2xl">
                 <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-6">Kill-Switch Protocols</h4>
                 <p className="text-xs text-rose-100/60 leading-relaxed font-medium mb-6">
                    In the event of neural drift exceeding 1.5%, use the global anchor below to immediately disconnect all autonomous agents from the core regional data fabric.
                 </p>
                 <button className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-rose-600/30 hover:bg-rose-700 transition-all border border-rose-500">Initialize Global Anchor Disconnect</button>
              </div>
              <div className="flex-1 p-8 rounded-[2.5rem] bg-blue-600/10 border border-blue-500/20 flex flex-col justify-center">
                 <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Platform Integrity</p>
                 <h4 className="text-3xl font-black text-blue-50">Locked 1.0</h4>
                 <p className="text-[11px] leading-relaxed text-blue-300 font-medium italic mt-2 opacity-60">"Governing autonomous agency with clinical-grade safety constraints."</p>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AgenticAiPLM;
