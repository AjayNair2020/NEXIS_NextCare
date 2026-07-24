
import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import HealthAssistant from './components/HealthAssistant';
import ProfileManager from './components/ProfileManager';
import AppointmentManager from './components/AppointmentManager';
import HealthMap from './components/HealthMap';
import TaxonomyExplorer from './components/TaxonomyExplorer';
import OperationsManager from './components/OperationsManager';
import OperationalOptimizer from './components/OperationalOptimizer';
import PlanningManager from './components/PlanningManager';
import SupplyChainManager from './components/SupplyChainManager';
import PharmaIndustryManager from './components/PharmaIndustryManager';
import PreventiveHealthManager from './components/PreventiveHealthManager';
import RBACManager from './components/RBACManager';
import PriceModelManager from './components/PriceModelManager';
import OrcHitaGovernance from './components/OrcHitaGovernance';
import AgenticAiPLM from './components/AgenticAiPLM';
import AgenticAiAssetManagement from './components/AgenticAiAssetManagement';
import MarineCareManager from './components/MarineCareManager';
import TeleMedicineManager from './components/TeleMedicineManager';
import RightPanel from './components/RightPanel';
import LandingPage from './components/LandingPage';
import FloatingChatBot from './components/FloatingChatBot';
import { User, DynamicRACI } from './types';
import { INITIAL_RACI } from './constants';
// @ts-ignore
import maritimeBg from './src/assets/images/maritime_collage_bg_1783251133035.jpg';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [raciConfig, setRaciConfig] = useState<DynamicRACI>(INITIAL_RACI);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isRightPanelCollapsed, setIsRightPanelCollapsed] = useState(false);
  const [isGISBotOpen, setIsGISBotOpen] = useState(false);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const [isAlertActive, setIsAlertActive] = useState(false);

  const triggerAlert = () => {
    setIsAlertActive(true);
    setTimeout(() => setIsAlertActive(false), 5000);
  };

  const handleLogin = (u: User, customRaci?: DynamicRACI) => {
    setUser(u);
    if (customRaci) {
      setRaciConfig(customRaci);
    }
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
  };

  const toggleGISBot = () => setIsGISBotOpen(prev => !prev);

  if (!user) {
    return <LandingPage onLogin={handleLogin} />;
  }

  // Permission Check
  const hasAccess = (tab: string) => {
    const roles = raciConfig[tab as keyof DynamicRACI];
    return roles?.includes(user.role);
  };

  const renderContent = () => {
    if (!hasAccess(activeTab)) {
      return (
        <div className={`flex flex-col items-center justify-center h-full text-center p-12 ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>
          <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-6">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold mb-2">Access Restricted</h3>
          <p className="text-slate-500 text-sm max-w-sm">
            Your current credential level ({user.role.replace('_', ' ')}) is not authorized to access the {activeTab.toUpperCase()} module as per the Dynamic RACI matrix.
          </p>
          <button 
            onClick={() => setActiveTab('dashboard')}
            className="mt-8 px-6 py-2 bg-emerald-500 text-white font-bold rounded-xl text-xs uppercase"
          >
            Return to Dashboard
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard isDarkMode={isDarkMode} />;
      case 'assistant':
        return <HealthAssistant />;
      case 'profile':
        return <ProfileManager />;
      case 'appointments':
        return <AppointmentManager />;
      case 'operations':
        return (
          <div className="space-y-8 h-full">
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-4">
               <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">Operational Spatial Feed</h3>
                  <p className="text-[10px] text-slate-400 font-bold">Syncing regional logistics with secondary analyzer.</p>
               </div>
               <button 
                onClick={toggleGISBot}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg ${isGISBotOpen ? 'bg-amber-600 text-white shadow-amber-600/30' : 'bg-amber-50 text-white shadow-amber-500/20 hover:bg-amber-600'}`}
               >
                 <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                 {isGISBotOpen ? 'Minimize GeoBot' : 'Launch GeoBot Analyzer'}
               </button>
            </div>
            <OperationsManager />
            <div className="h-[400px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
               <HealthMap variant="operations" isAnalyzerOpen={isGISBotOpen} onToggleAnalyzer={toggleGISBot} />
            </div>
          </div>
        );
      case 'strategy':
        return <OperationalOptimizer />;
      case 'planning':
        return <PlanningManager isDarkMode={isDarkMode} />;
      case 'supplyChain':
        return <SupplyChainManager isDarkMode={isDarkMode} />;
      case 'pharmaIndustry':
        return <PharmaIndustryManager isDarkMode={isDarkMode} />;
      case 'preventiveHealth':
        return <PreventiveHealthManager isDarkMode={isDarkMode} />;
      case 'map':
        return <HealthMap isAnalyzerOpen={isGISBotOpen} onToggleAnalyzer={toggleGISBot} />;
      case 'taxonomy':
        return <TaxonomyExplorer />;
      case 'marineCare':
        return <MarineCareManager />;
      case 'teleMedicine':
        return <TeleMedicineManager />;
      case 'priceModel':
        return (
          <PriceModelManager 
            user={user} 
            setUser={setUser} 
            raciConfig={raciConfig} 
            onUpdateRACI={setRaciConfig} 
            isDarkMode={isDarkMode}
          />
        );
      case 'rbac':
        return <RBACManager raciConfig={raciConfig} onUpdateRACI={setRaciConfig} />;
      case 'orcHita':
        return <OrcHitaGovernance />;
      case 'agenticPlm':
        return <AgenticAiPLM />;
      case 'agenticAssets':
        return <AgenticAiAssetManagement />;
      default:
        return <Dashboard isDarkMode={isDarkMode} />;
    }
  };

  return (
    <div className={`min-h-screen flex overflow-hidden transition-all duration-500 ${isDarkMode ? 'bg-slate-950' : 'bg-slate-50'} ${isAlertActive ? 'ring-[12px] ring-rose-500/20' : ''}`}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout} 
        raciConfig={raciConfig}
        isDarkMode={isDarkMode}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />
      
      {/* Main Workspace */}
      <main 
        ref={mainScrollRef}
        className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'} ${isRightPanelCollapsed ? 'mr-12' : 'mr-80'} p-8 h-screen overflow-y-auto custom-scrollbar relative transition-all duration-500`}
      >
        {isAlertActive && (
          <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-300">
            <div className="bg-rose-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-rose-400">
              <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
              <span className="text-xs font-black uppercase tracking-[0.2em]">Emergency Protocol: Area SA-3 High Inflow</span>
            </div>
          </div>
        )}

        <div className="max-w-5xl mx-auto pb-32">
          {/* Top Bar */}
          <div className={`flex items-center justify-between mb-8 sticky top-0 backdrop-blur-md z-[60] py-2 transition-colors ${isDarkMode ? 'bg-slate-950/80' : 'bg-slate-50/80'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl shadow-sm border flex items-center justify-center transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-white border-slate-200 text-slate-400'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input 
                type="text" 
                placeholder="Global System Search..."
                className={`bg-transparent border-none focus:ring-0 text-sm font-medium w-64 placeholder:text-slate-400 transition-colors ${isDarkMode ? 'text-slate-100' : 'text-slate-600'}`}
              />
            </div>
            
            <div className="flex items-center gap-4">
              {/* GIS Analyzer Link in Header */}
              <button 
                onClick={toggleGISBot}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-300 group ${
                  isGISBotOpen 
                    ? 'bg-amber-500 border-amber-400 text-white shadow-[0_10px_25px_rgba(245,158,11,0.2)]' 
                    : (isDarkMode ? 'bg-slate-900 border-slate-800 text-amber-500 hover:bg-slate-800' : 'bg-white border-slate-200 text-amber-500 hover:bg-amber-50')
                }`}
                title="Toggle Spatial Intelligence Analyzer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
                <span className="text-[10px] font-black uppercase tracking-widest">{isGISBotOpen ? 'Close Analyzer' : 'Open GeoBot'}</span>
              </button>

              {/* Theme Toggle Button */}
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2.5 rounded-xl border transition-all duration-300 group ${
                  isDarkMode 
                    ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800 shadow-[0_0_15px_rgba(251,191,36,0.1)]' 
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 shadow-sm'
                }`}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? (
                  <svg className="w-5 h-5 transition-transform group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.95 17.95l.707-.707M7.05 7.05l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 transition-transform group-hover:-rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              <div className="flex items-center gap-3 pl-4">
                <div className="text-right">
                  <p className={`text-xs font-bold transition-colors ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>{user.fullName}</p>
                  <div className="flex items-center justify-end gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                    <p className="text-[9px] text-emerald-600 font-black uppercase tracking-widest">{user.role.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-white font-black text-xs shadow-lg border border-white/10">
                  {user.fullName.split(' ').map(n => n[0]).join('')}
                </div>
              </div>
            </div>
          </div>

          {/* Premium Application Header/Title Banner Area */}
          <div className={`relative mb-8 rounded-[2rem] overflow-hidden shadow-2xl border transition-all duration-300 h-44 flex flex-col justify-end p-8 group ${
            isDarkMode ? 'border-blue-950/40 bg-slate-950' : 'border-slate-200/80 bg-slate-900'
          }`}>
            {/* Background Collage Image */}
            <div className="absolute inset-0 z-0 overflow-hidden">
              <img 
                src={maritimeBg} 
                alt="NEXIS Maritime Seafarer Collage Header" 
                className="w-full h-full object-cover opacity-60 filter contrast-[1.05] brightness-[0.7] group-hover:scale-[1.02] transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
            </div>

            {/* Header Content */}
            <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/20 ring-4 ring-amber-500/15 shrink-0 transition-transform group-hover:scale-105 duration-300">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-black tracking-tighter uppercase italic text-white mb-1 drop-shadow-md">
                    NEXIS: {(() => {
                      switch (activeTab) {
                        case 'dashboard': return 'Clinical Command';
                        case 'marineCare': return 'MarineCARE';
                        case 'teleMedicine': return 'TeleMedicine';
                        case 'assistant': return 'AI Assistant';
                        case 'operations': return 'Operations';
                        case 'planning': return 'Planning';
                        case 'pharmaIndustry': return 'Pharma Control';
                        case 'orcHita': return 'Governance';
                        case 'agenticPlm': return 'Agentic PLM';
                        case 'agenticAssets': return 'Agentic Assets';
                        case 'strategy': return 'AI Optimizer';
                        case 'map': return 'Health Map';
                        case 'supplyChain': return 'Supply Chain';
                        case 'appointments': return 'Appointments';
                        case 'taxonomy': return 'Knowledge Hub';
                        case 'preventiveHealth': return 'Preventive';
                        case 'profile': return 'Health Profile';
                        case 'priceModel': return 'Price Modeler';
                        case 'rbac': return 'RACI Console';
                        default: return 'Intelligence';
                      }
                    })()}
                  </h1>
                  <p className="text-[10px] md:text-xs text-amber-400 font-bold uppercase tracking-[0.2em] drop-shadow">
                    {(() => {
                      switch (activeTab) {
                        case 'dashboard': return 'Real-time telemetry, predictive briefings, and seafarer monitoring';
                        case 'marineCare': return 'Integrated seafarer wellness program and health intelligence pipeline';
                        case 'teleMedicine': return 'Mobile patient profiles, symptomatic analysis, wearable vitals, and medical history';
                        case 'assistant': return 'Secure medical diagnostics and automated consultation support';
                        case 'operations': return 'Global regional logistics and emergency response coordination';
                        case 'planning': return 'Roster optimizations, system lineage, and long-term forecasts';
                        case 'pharmaIndustry': return 'Supply-chain integrations, asset compliance, and batch trackers';
                        case 'orcHita': return 'Decentralized compliance, regulatory audits, and protocol frameworks';
                        case 'agenticPlm': return 'Clinical product lifecycle management and automated validation';
                        case 'agenticAssets': return 'Software and Hardware asset management under sovereign orchestration';
                        case 'strategy': return 'Heuristic-driven resource allocation and clinical latency tuners';
                        case 'map': return 'Interactive geographic intelligence and medical vessel locations';
                        case 'supplyChain': return 'Maritime inventory audits and logistics resilience monitoring';
                        case 'appointments': return 'Manage active patient consultations and clinical rosters';
                        case 'taxonomy': return 'Medical concept lineages, semantic graphs, and clinical protocols';
                        case 'preventiveHealth': return 'Risk scoring models, proactive diagnostics, and routine screenings';
                        case 'profile': return 'Biometric identity keys, EHR records, and credential management';
                        case 'priceModel': return 'Cost-efficiency projections and clinical service cost structures';
                        case 'rbac': return 'Sovereign identity role mapping and permission overrides';
                        default: return 'Operational command console and secure seafarer management';
                      }
                    })()}
                  </p>
                </div>
              </div>
              <div className="bg-slate-950/60 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-md flex items-center gap-2 self-start md:self-auto text-[10px] font-black uppercase tracking-widest text-blue-300">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span>Secured Workspace Active</span>
              </div>
            </div>
          </div>

          <div className={isDarkMode ? 'dark-theme-content' : ''}>
            {renderContent()}
          </div>
        </div>

        {/* Global GeoBot Analyzer Window */}
        <div 
          className={`fixed bottom-0 z-[100] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isGISBotOpen 
              ? `left-[${isSidebarCollapsed ? '100px' : '260px'}] right-[${isRightPanelCollapsed ? '60px' : '340px'}] h-[60vh]` 
              : `left-[${isSidebarCollapsed ? '100px' : '260px'}] right-[${isRightPanelCollapsed ? '60px' : '340px'}] h-0`
          } px-8`}
        >
          {isGISBotOpen && (
            <div className="flex flex-col h-full bg-slate-900 rounded-t-[3rem] shadow-[0_-20px_80px_rgba(0,0,0,0.4)] border-t border-x border-white/10 overflow-hidden animate-in slide-in-from-bottom duration-700">
              <div className="px-10 py-6 border-b border-white/5 flex items-center justify-between bg-[#0A1221] backdrop-blur-3xl">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-amber-500/20">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tighter text-white italic">GeoBot Intelligence Analyzer</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-amber-500 uppercase tracking-[0.2em]">Sovereign Pipeline: active</span>
                      <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                      <span className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em]">Source: geobots.xyz</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="hidden md:flex flex-col text-right">
                    <span className="text-[9px] font-black uppercase text-emerald-500 tracking-widest">Global Map Sync 100%</span>
                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest italic">Latent telemetry stream active</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => window.open('https://geobots.xyz/', '_blank')}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:bg-white/5 transition-all border border-white/10"
                      title="Open in Full Window"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </button>
                    <button 
                      onClick={toggleGISBot}
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-rose-400 hover:bg-rose-500/10 transition-all border border-rose-500/20"
                      title="Minimize Analyzer"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex-1 bg-black relative">
                <div className="absolute inset-0 bg-blue-500/5 pointer-events-none z-10"></div>
                <iframe 
                  src="https://geobots.xyz/" 
                  className="w-full h-full border-none grayscale-[0.2] contrast-[1.1]"
                  title="GIS Analysis Engine"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Persistent Right Intelligence Panel */}
      <RightPanel 
        user={user}
        setActiveTab={setActiveTab} 
        mainScrollRef={mainScrollRef} 
        onTriggerAlert={triggerAlert}
        isDarkMode={isDarkMode}
        isCollapsed={isRightPanelCollapsed}
        setIsCollapsed={setIsRightPanelCollapsed}
      />

      {/* Persistent AI Chatbot */}
      <FloatingChatBot isDarkMode={isDarkMode} />
    </div>
  );
};

export default App;
