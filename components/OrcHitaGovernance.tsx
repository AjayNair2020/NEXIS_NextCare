import React, { useState } from 'react';
import { MOCK_ORCHITA_KPIs } from '../constants';

interface OrcHitaGovernanceProps {
  isDarkMode?: boolean;
}

const OrcHitaGovernance: React.FC<OrcHitaGovernanceProps> = ({ isDarkMode = false }) => {
  const [activeLoop, setActiveLoop] = useState<string | null>('citizen-vitals');
  const [isOrchestrating, setIsOrchestrating] = useState(false);

  const feedbackLoops = [
    { id: 'citizen-vitals', name: 'Citizen Health Vitals', reach: 'Regional', pulse: 'Steady', desc: 'Aggregated biometric telemetry for urban planning.' },
    { id: 'urban-mobility', name: 'Urban Mobility Stress', reach: 'City-Wide', pulse: 'Surge', desc: 'Transit impact on respiratory and stress markers.' },
    { id: 'participatory-budget', name: 'Participatory Health Budget', reach: 'District', pulse: 'Voting', desc: 'Direct democratic allocation of local clinic resources.' }
  ];

  const handleOrchestrate = () => {
    setIsOrchestrating(true);
    setTimeout(() => setIsOrchestrating(false), 2500);
  };

  const isDark = isDarkMode;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className={`text-3xl font-black tracking-tight ${isDark ? 'text-blue-50' : 'text-slate-800'} uppercase italic`}>ORC.HITA Governance</h2>
          <p className={`font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Orchestration of Democratic Participatory Feedback Loops for City Health Operations.</p>
        </div>
        <div className="flex gap-4">
           <div className={`px-4 py-2 rounded-2xl border flex items-center gap-3 ${isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-black uppercase tracking-widest">Feedback Sync: Nominal</span>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Feedback Loops Column */}
        <div className="lg:col-span-1 space-y-6">
           <h3 className={`text-sm font-black uppercase tracking-[0.2em] px-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Participatory Loops</h3>
           <div className="space-y-3">
              {feedbackLoops.map(loop => (
                <button 
                  key={loop.id}
                  onClick={() => setActiveLoop(loop.id)}
                  className={`w-full text-left p-6 rounded-[2.5rem] border transition-all relative overflow-hidden group ${
                    activeLoop === loop.id 
                      ? 'bg-blue-600 text-white border-blue-500 shadow-2xl scale-[1.02]' 
                      : (isDark ? 'bg-[#23324a] border-blue-800 hover:border-blue-500/30' : 'bg-white border-slate-200/60 hover:border-blue-100 shadow-sm')
                  }`}
                >
                   <div className="absolute -right-4 -top-4 w-20 h-20 bg-white/5 rounded-full group-hover:scale-150 transition-transform"></div>
                   <div className="flex justify-between items-start mb-3 relative z-10">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border ${
                        activeLoop === loop.id ? 'bg-white/20 border-white/30 text-white' : (isDark ? 'bg-slate-900 text-amber-400 border-white/5' : 'bg-slate-100 text-slate-700 border-slate-200')
                      }`}>
                        {loop.pulse}
                      </span>
                      <span className={`text-[9px] font-bold opacity-60 uppercase ${activeLoop === loop.id ? 'text-white' : (isDark ? 'text-slate-300' : 'text-slate-500')}`}>{loop.reach}</span>
                   </div>
                   <h4 className={`font-black text-lg italic tracking-tight mb-2 relative z-10 ${activeLoop === loop.id ? 'text-white' : (isDark ? 'text-blue-50' : 'text-slate-800')}`}>{loop.name}</h4>
                   <p className={`text-[11px] leading-relaxed relative z-10 ${activeLoop === loop.id ? 'text-blue-100/90' : (isDark ? 'text-slate-300' : 'text-slate-600')}`}>
                      {loop.desc}
                   </p>
                </button>
              ))}
           </div>
        </div>

        {/* Intelligence Orchestration Workspace */}
        <div className="lg:col-span-2 space-y-8">
           <div className={`p-10 rounded-[3rem] border transition-all ${isDark ? 'bg-[#23324a] border-blue-800 shadow-2xl text-white' : 'bg-white border-slate-200/60 shadow-sm text-slate-800'}`}>
              <div className="flex items-center justify-between mb-10">
                 <div>
                    <h3 className="text-xl font-black uppercase italic tracking-tighter">Loop Orchestration Core</h3>
                    <p className={`text-xs font-bold uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Participatory Feedback Processing</p>
                 </div>
                 <button 
                  onClick={handleOrchestrate}
                  disabled={isOrchestrating}
                  className={`px-8 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] transition-all flex items-center gap-3 shadow-2xl ${
                    isOrchestrating 
                      ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' 
                      : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/20'
                  }`}
                 >
                    {isOrchestrating ? (
                       <>
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Synthesizing Pulse...
                       </>
                    ) : (
                       <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        Trigger Orchestration
                       </>
                    )}
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                 {MOCK_ORCHITA_KPIs.map(kpi => (
                   <div key={kpi.id} className={`p-8 rounded-[2rem] border transition-all ${isDark ? 'bg-slate-950/40 border-blue-900/50 text-white' : 'bg-slate-50 border-slate-200/60 shadow-inner text-slate-800'}`}>
                      <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{kpi.name}</p>
                      <div className="flex items-baseline gap-3 mb-4">
                         <span className={`text-4xl font-black ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{kpi.value}</span>
                         <span className={`text-[10px] font-black uppercase ${kpi.trend === 'up' ? (isDark ? 'text-emerald-400' : 'text-emerald-600') : (isDark ? 'text-rose-400' : 'text-rose-600')}`}>{kpi.trend}</span>
                      </div>
                      <p className={`text-[10px] leading-relaxed italic ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{kpi.description}</p>
                   </div>
                 ))}
              </div>

              <div className={`p-8 rounded-[2.5rem] border ${isDark ? 'bg-blue-600/10 border-blue-500/20' : 'bg-blue-50 border-blue-100'}`}>
                 <h4 className={`text-[10px] font-black uppercase tracking-widest mb-4 ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>AI Democratic Protocol Suggestion</h4>
                 <p className={`text-sm leading-relaxed font-medium italic ${isDark ? 'text-blue-100' : 'text-blue-900'}`}>
                    "Feedback from the SoMa Mobility Loop indicates a 14% increase in respiratory complaints. Citizen consensus suggests reallocating 5% of Urban Health Funds to localized green-transit corridors in Q3."
                 </p>
                 <div className="mt-6 flex gap-4">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg">Validate Proposal</button>
                    <button className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${isDark ? 'border-white/10 text-white hover:bg-white/5' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>Open Citizen Forum</button>
                 </div>
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-8 rounded-[2.5rem] border ${isDark ? 'bg-slate-900 border-blue-800' : 'bg-white border-slate-200/60 shadow-sm'}`}>
                 <h4 className={`text-[10px] font-black uppercase tracking-widest mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Orchestration Tools</h4>
                 <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Citizen Portal', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
                      { label: 'Bias Inspector', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944' },
                      { label: 'Conflict Resolver', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                      { label: 'Equity Matrix', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z' }
                    ].map(tool => (
                      <button key={tool.label} className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all group ${isDark ? 'bg-slate-950 border-blue-900/50 hover:border-amber-500/50' : 'bg-slate-50 border-slate-200/60 hover:bg-white'}`}>
                         <svg className={`w-5 h-5 group-hover:text-amber-500 transition-colors mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tool.icon} /></svg>
                         <span className={`text-[9px] font-black uppercase tracking-tighter group-hover:text-slate-200 transition-colors ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{tool.label}</span>
                      </button>
                    ))}
                 </div>
              </div>
              <div className={`p-8 rounded-[2.5rem] border flex flex-col justify-center ${isDark ? 'bg-slate-900 border-blue-800' : 'bg-emerald-50 border-emerald-200/60 shadow-sm'}`}>
                 <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>Urban Resilience Matrix</p>
                 <h4 className={`text-3xl font-black mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>Sovereign 1.0</h4>
                 <p className={`text-[11px] leading-relaxed font-medium italic ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>"Ensuring democratic integrity in urban health systems through participatory intelligence."</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default OrcHitaGovernance;
