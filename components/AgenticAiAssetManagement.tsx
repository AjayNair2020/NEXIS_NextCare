
import React, { useState } from 'react';
import { MOCK_AI_ASSETS } from '../constants';
import { AIAssset } from '../types';

const AgenticAiAssetManagement: React.FC<{ isDarkMode?: boolean }> = ({ isDarkMode }) => {
  const [assets, setAssets] = useState<AIAssset[]>(MOCK_AI_ASSETS);
  const [activeTab, setActiveTab] = useState<'inventory' | 'financials' | 'health'>('inventory');
  const [filter, setFilter] = useState<'ALL' | 'HARDWARE' | 'SOFTWARE'>('ALL');

  const filteredAssets = assets.filter(as => filter === 'ALL' || as.type === filter);

  const totalMonthlyCost = assets.reduce((acc, curr) => acc + curr.costMonthly, 0);

  const isDark = isDarkMode;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className={`text-3xl font-black tracking-tight ${isDark ? 'text-blue-50' : 'text-slate-800'} uppercase italic`}>AgenticAI SAM/HAM</h2>
          <p className="text-slate-500 font-medium">Software & Hardware Asset Management for AI Infrastructure.</p>
        </div>
        <div className={`flex p-1 rounded-2xl shadow-xl overflow-x-auto border ${isDark ? 'bg-white/10 border-blue-800/30 backdrop-blur-md' : 'bg-slate-100 border-slate-200'}`}>
          {['inventory', 'financials', 'health'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab ? 'bg-amber-500 text-white shadow-lg' : (isDark ? 'text-blue-300/60 hover:text-amber-400' : 'text-slate-600 hover:text-amber-500')}`}
            >
              {tab === 'inventory' ? 'Asset Registry' : tab}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'inventory' && (
        <div className="space-y-6">
           <div className="flex justify-between items-center px-2">
              <div className="flex gap-2">
                 {['ALL', 'HARDWARE', 'SOFTWARE'].map(f => (
                   <button 
                    key={f} 
                    onClick={() => setFilter(f as any)}
                    className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all border ${filter === f ? 'bg-blue-600 text-white border-blue-500 shadow-lg' : (isDark ? 'bg-white/5 border-white/10 text-blue-300/50 hover:text-blue-100' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800')}`}
                   >
                     {f}
                   </button>
                 ))}
              </div>
              <button className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-emerald-600 transition-all flex items-center gap-2">
                 <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                 Add Asset
              </button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssets.map(asset => (
                <div key={asset.id} className="p-8 rounded-[2.5rem] bg-[#23324a] border border-blue-800 shadow-xl transition-all hover:-translate-y-1 group">
                   <div className="flex justify-between items-start mb-6">
                      <div className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-[0.2em] border ${asset.type === 'HARDWARE' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : 'bg-purple-500/10 border-purple-500/30 text-purple-400'}`}>
                         {asset.type}
                      </div>
                      <span className={`w-2.5 h-2.5 rounded-full ${asset.status === 'online' ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.4)]`}></span>
                   </div>
                   <h4 className="text-xl font-black text-blue-50 mb-1 italic tracking-tighter truncate">{asset.name}</h4>
                   <p className="text-[10px] font-black text-blue-300/30 uppercase tracking-widest mb-8">{asset.provider}</p>
                   
                   <div className="space-y-6 pt-6 border-t border-white/5">
                      <div className="flex justify-between items-end">
                         <span className="text-[10px] font-bold text-slate-500 uppercase">Operational Health</span>
                         <span className={`text-[10px] font-black ${asset.healthScore > 80 ? 'text-emerald-500' : 'text-rose-500'}`}>{asset.healthScore}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                         <div className={`h-full transition-all duration-1000 ${asset.healthScore > 80 ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${asset.healthScore}%` }}></div>
                      </div>
                   </div>

                   <div className="mt-8 flex justify-between items-center">
                      <div>
                         <p className="text-[8px] font-black text-blue-300/30 uppercase tracking-widest">Monthly Cost</p>
                         <p className="text-lg font-black text-blue-50">${asset.costMonthly.toLocaleString()}</p>
                      </div>
                      {asset.certified && (
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500" title="Governance Certified">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        </div>
                      )}
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'financials' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-500">
           <div className="lg:col-span-2 p-10 rounded-[3rem] bg-[#23324a] border border-blue-800 shadow-2xl">
              <h3 className="text-xl font-black text-blue-50 uppercase tracking-tighter mb-10 italic">Infrastructure Cost Distribution</h3>
              <div className="space-y-10">
                 {[
                   { label: 'Compute & Neural Clusters', pct: 64, val: totalMonthlyCost * 0.64 },
                   { label: 'Licensed MCP Protocols', pct: 22, val: totalMonthlyCost * 0.22 },
                   { label: 'Edge GIS Nodes', pct: 14, val: totalMonthlyCost * 0.14 }
                 ].map(cost => (
                   <div key={cost.label}>
                      <div className="flex justify-between items-end mb-3">
                         <span className="text-sm font-bold text-blue-100">{cost.label}</span>
                         <span className="text-sm font-black text-amber-500">${cost.val.toLocaleString()}</span>
                      </div>
                      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                         <div className="h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]" style={{ width: `${cost.pct}%` }}></div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
           <div className="space-y-8">
              <div className="p-8 rounded-[2.5rem] bg-amber-500/10 border border-amber-500/20 shadow-xl">
                 <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">Total Monthly OpsEx</p>
                 <h4 className="text-5xl font-black text-blue-50 tracking-tighter italic">${totalMonthlyCost.toLocaleString()}</h4>
                 <div className="mt-6 flex items-center gap-2 text-emerald-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    <span className="text-[10px] font-black uppercase tracking-widest">+4.2% VS PREV CYCLE</span>
                 </div>
              </div>
              <div className="p-8 rounded-[2.5rem] bg-slate-900 border border-blue-800 shadow-2xl">
                 <h4 className="text-[10px] font-black text-blue-300/40 uppercase tracking-widest mb-4">Financial Directive</h4>
                 <p className="text-xs text-blue-100/60 leading-relaxed font-medium italic">
                   "Neural cluster expansion in Area SA-2 is projected to reduce regional latency by 12% at an 18% cost increase. ROI confirmed by NEXIS Financial Core."
                 </p>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'health' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="p-10 rounded-[3rem] bg-[#23324a] border border-blue-800 shadow-2xl">
              <h4 className="text-xl font-black text-blue-50 italic mb-10">Cluster Health Matrix</h4>
              <div className="grid grid-cols-2 gap-8">
                 {[
                   { label: 'Uptime (24h)', val: '99.998%', color: 'emerald' },
                   { label: 'Hardware Degradation', val: '0.012%', color: 'blue' },
                   { label: 'Protocol Drift', val: 'Negligible', color: 'emerald' },
                   { label: 'Asset Lifecycle', val: 'Optimal', color: 'amber' }
                 ].map(stat => (
                   <div key={stat.label} className="p-6 rounded-3xl bg-slate-950/50 border border-blue-900/50">
                      <p className="text-[9px] font-black text-blue-300/30 uppercase tracking-widest mb-2">{stat.label}</p>
                      <p className={`text-xl font-black ${stat.color === 'emerald' ? 'text-emerald-500' : stat.color === 'amber' ? 'text-amber-500' : 'text-blue-500'}`}>{stat.val}</p>
                   </div>
                 ))}
              </div>
           </div>
           <div className="p-10 rounded-[3rem] bg-slate-900 border border-blue-800 shadow-2xl relative group overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl"></div>
              <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-8">Maintenance Protocol Status</h4>
              <div className="space-y-6">
                 {[
                   { name: 'Cluster SF-Main Rotation', status: 'Queued', time: '2h' },
                   { name: 'GIS Edge Integrity Sync', status: 'Active', time: 'LIVE' },
                   { name: 'Database Vacuum (Global)', status: 'Pending', time: '14h' }
                 ].map(proc => (
                   <div key={proc.name} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 group/proc">
                      <div className="flex items-center gap-4">
                         <div className="w-2 h-2 rounded-full bg-blue-500 group-hover/proc:animate-ping"></div>
                         <span className="text-sm font-bold text-blue-50">{proc.name}</span>
                      </div>
                      <div className="text-right">
                         <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{proc.status}</p>
                         <p className="text-[9px] font-bold text-slate-500 uppercase">{proc.time}</p>
                      </div>
                   </div>
                 ))}
              </div>
              <button className="w-full mt-10 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-white/10 transition-all">Force Full Integrity Scan</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default AgenticAiAssetManagement;
