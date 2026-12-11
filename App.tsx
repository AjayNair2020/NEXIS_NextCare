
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
import HealthCertificateManager from './components/HealthCertificateManager';
import RightPanel from './components/RightPanel';
import LandingPage from './components/LandingPage';
import FloatingChatBot from './components/FloatingChatBot';
import SuperAdminGoogleMap from './components/SuperAdminGoogleMap';
import { MapsProviderRoot } from './components/MapsProviderWrapper';
import AppErrorBoundary from './components/AppErrorBoundary';
import { User, DynamicRACI } from './types';
import { INITIAL_RACI } from './constants';
// @ts-ignore
import maritimeBg from './src/assets/images/maritime_collage_bg_1783251133035.jpg';

interface SearchableModule {
  id: string;
  name: string;
  category: string;
  keywords: string[];
  description: string;
}

const SEARCHABLE_MODULES: SearchableModule[] = [
  { id: 'dashboard', name: 'Clinical Command Dashboard', category: 'Clinical', keywords: ['dashboard', 'telemetry', 'home', 'main', 'overview', 'vitals'], description: 'Real-time seafarer telemetry & clinical status' },
  { id: 'marineCare', name: 'MarineCARE Seafarer Wellness', category: 'Clinical', keywords: ['marine', 'care', 'wellness', 'seafarer', 'maritime', 'vessel'], description: 'Integrated maritime health intelligence pipeline' },
  { id: 'teleMedicine', name: 'TeleMedicine Consultations', category: 'Clinical', keywords: ['telemedicine', 'consult', 'video', 'doctor', 'symptoms', 'remote'], description: 'Mobile patient profiles and remote care' },
  { id: 'healthCertificate', name: 'Health Certificate Hub', category: 'Certificates', keywords: ['certificate', 'phycheck', 'phygital', 'lab', 'stcw', 'ilo', 'fitness'], description: 'Physical examinations, verifiable NFC credentials, & lab reports' },
  { id: 'phyCheckCert', name: 'PhyCheck & Medical Fitness', category: 'Certificates', keywords: ['certificate', 'phycheck', 'physical', 'fitness', 'stcw', 'ilo', 'exam'], description: 'Physical fitness & mandatory STCW/ILO reviews' },
  { id: 'phygitalCert', name: 'Phygital NFC Health Passports', category: 'Certificates', keywords: ['phygital', 'passport', 'nfc', 'blockchain', 'qr', 'zkp', 'card'], description: 'NFC-enabled sovereign health credential' },
  { id: 'labTestReport', name: 'Lab Test Pathology Reports', category: 'Certificates', keywords: ['lab', 'pathology', 'blood', 'toxicology', 'specimen', 'test'], description: 'Specimen diagnostics and authenticated reports' },
  { id: 'assistant', name: 'AI Clinical Copilot & Assistant', category: 'Intelligence', keywords: ['ai', 'assistant', 'copilot', 'diagnostics', 'triage', 'chat'], description: 'Interactive medical guidance and triage' },
  { id: 'operations', name: 'Field Operations & Dispatch', category: 'Operations', keywords: ['operations', 'logistics', 'dispatch', 'emergency', 'spatial'], description: 'Global emergency coordination & live dispatch' },
  { id: 'planning', name: 'Strategic Planning & Roster', category: 'Operations', keywords: ['planning', 'strategy', 'capacity', 'forecast', 'roster'], description: 'Resource optimization & stress forecasts' },
  { id: 'pharmaIndustry', name: 'Pharma MES/ERP Production', category: 'Operations', keywords: ['pharma', 'mes', 'erp', 'inventory', 'drugs', 'batches'], description: 'Production batches & pharmaceutical inventory' },
  { id: 'orcHita', name: 'ORC.HITA Governance & Compliance', category: 'Governance', keywords: ['governance', 'orchita', 'compliance', 'ledger', 'audit'], description: 'Decentralized compliance & regulatory auditing' },
  { id: 'agenticPlm', name: 'Agentic Product Lifecycle (PLM)', category: 'Governance', keywords: ['plm', 'agentic', 'lifecycle', 'validation', 'models'], description: 'Medical device & clinical software PLM' },
  { id: 'agenticAssets', name: 'Agentic SAM / HAM Hardware Assets', category: 'Governance', keywords: ['assets', 'hardware', 'software', 'sam', 'ham', 'servers'], description: 'Sovereign compute cluster & asset tracker' },
  { id: 'strategy', name: 'Operational AI Optimizer', category: 'Governance', keywords: ['optimizer', 'cost', 'latency', 'budget', 'resource'], description: 'Heuristic-driven resource allocation' },
  { id: 'map', name: 'Interactive Health GIS Map', category: 'Intelligence', keywords: ['map', 'gis', 'geography', 'hotspots', 'vessels', 'ports'], description: 'Global maritime fleet and medical locations' },
  { id: 'supplyChain', name: 'Supply Chain & Maritime SCM', category: 'Logistics', keywords: ['supply', 'chain', 'scm', 'cargo', 'cold chain'], description: 'Maritime logistics & inventory audits' },
  { id: 'appointments', name: 'Appointments & Consult Agenda', category: 'Clinical', keywords: ['appointments', 'agenda', 'calendar', 'doctor', 'schedule'], description: 'Patient consultations & clinical schedules' },
  { id: 'taxonomy', name: 'Medical Knowledge Taxonomy', category: 'Clinical', keywords: ['taxonomy', 'knowledge', 'icd', 'protocols', 'library'], description: 'Clinical ontology & diagnostic reference' },
  { id: 'preventiveHealth', name: 'Preventive Health & Screening', category: 'Clinical', keywords: ['preventive', 'risk', 'screening', 'proactive'], description: 'Early risk scoring & screening protocols' },
  { id: 'profile', name: 'Health Profile & Biometrics', category: 'Account', keywords: ['profile', 'biometrics', 'records', 'ehr', 'vitals', 'settings'], description: 'Aggregated biometric vitals & medical records' },
  { id: 'priceModel', name: 'Price Model & RACI Studio', category: 'Administration', keywords: ['pricing', 'model', 'subscription', 'plans', 'billing'], description: 'Cost projections & plan tier management' },
  { id: 'rbac', name: 'RACI Security Console', category: 'Administration', keywords: ['rbac', 'raci', 'permissions', 'roles', 'access', 'security'], description: 'Sovereign permission matrix & role mappings' },
];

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
  const [isMapsQuotaExceeded, setIsMapsQuotaExceeded] = useState(false);

  // Global Search Navigation State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchSelectedIndex, setSearchSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleQuotaExceeded = () => setIsMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Keyboard shortcut (⌘K or Ctrl+K) for global navigation search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  const mapsQuotaBanner = isMapsQuotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  if (!user) {
    return (
      <>
        {mapsQuotaBanner}
        <LandingPage onLogin={handleLogin} />
      </>
    );
  }

  // Permission Check with parent group resolution and safe fallback
  const hasAccess = (tab: string): boolean => {
    if (tab === 'healthCertificate') {
      return (
        (raciConfig.healthCertificate ? raciConfig.healthCertificate.includes(user.role) : false) ||
        (raciConfig.phyCheckCert ? raciConfig.phyCheckCert.includes(user.role) : false) ||
        (raciConfig.phygitalCert ? raciConfig.phygitalCert.includes(user.role) : false) ||
        (raciConfig.labTestReport ? raciConfig.labTestReport.includes(user.role) : false)
      );
    }
    if (tab === 'healthOpsHub') {
      return (
        (raciConfig.healthOpsHub ? raciConfig.healthOpsHub.includes(user.role) : false) ||
        (raciConfig.operations ? raciConfig.operations.includes(user.role) : false) ||
        (raciConfig.planning ? raciConfig.planning.includes(user.role) : false) ||
        (raciConfig.pharmaIndustry ? raciConfig.pharmaIndustry.includes(user.role) : false)
      );
    }
    if (tab === 'healthGovernance') {
      return (
        (raciConfig.healthGovernance ? raciConfig.healthGovernance.includes(user.role) : false) ||
        (raciConfig.orcHita ? raciConfig.orcHita.includes(user.role) : false) ||
        (raciConfig.agenticPlm ? raciConfig.agenticPlm.includes(user.role) : false) ||
        (raciConfig.agenticAssets ? raciConfig.agenticAssets.includes(user.role) : false) ||
        (raciConfig.strategy ? raciConfig.strategy.includes(user.role) : false) ||
        (raciConfig.map ? raciConfig.map.includes(user.role) : false) ||
        (raciConfig.supplyChain ? raciConfig.supplyChain.includes(user.role) : false)
      );
    }
    const roles = raciConfig[tab as keyof DynamicRACI];
    return roles ? roles.includes(user.role) : true;
  };

  // Filtered searchable modules for the current user
  const filteredSearchModules = SEARCHABLE_MODULES.filter(m => {
    if (!hasAccess(m.id)) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      m.name.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.keywords.some(k => k.toLowerCase().includes(q))
    );
  }).slice(0, 8);

  const handleSelectModule = (id: string) => {
    setActiveTab(id);
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  const getBreadcrumbParent = (tab: string) => {
    if (['phyCheckCert', 'phygitalCert', 'labTestReport'].includes(tab)) {
      return { id: 'healthCertificate', label: 'Health Certificate' };
    }
    if (['operations', 'planning', 'pharmaIndustry'].includes(tab)) {
      return { id: 'healthOpsHub', label: 'Health Ops Hub' };
    }
    if (['orcHita', 'agenticPlm', 'agenticAssets', 'strategy', 'map', 'supplyChain'].includes(tab)) {
      return { id: 'healthGovernance', label: 'Health Governance' };
    }
    return null;
  };

  const breadcrumbParent = getBreadcrumbParent(activeTab);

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
            className="mt-8 px-6 py-2 bg-emerald-500 text-white font-bold rounded-none text-xs uppercase"
          >
            Return to Dashboard
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard isDarkMode={isDarkMode} user={user} />;
      case 'assistant':
        return (
          <div className="space-y-8">
            <HealthAssistant isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="assistant" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'profile':
        return (
          <div className="space-y-8">
            <ProfileManager isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="profile" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'appointments':
        return <AppointmentManager isDarkMode={isDarkMode} />;
      case 'operations':
        return (
          <div className="space-y-8 h-full">
            <div className={`flex items-center justify-between p-4 rounded-none border ${isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 shadow-sm'} mb-4`}>
               <div>
                  <h3 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-blue-50' : 'text-slate-800'}`}>Operational Spatial Feed</h3>
                  <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-400'} font-bold`}>Syncing regional logistics with secondary analyzer.</p>
               </div>
               <button 
                onClick={toggleGISBot}
                className={`flex items-center gap-2 px-4 py-2 rounded-none text-[10px] font-black uppercase tracking-widest transition-all shadow-lg ${isGISBotOpen ? 'bg-amber-600 text-white shadow-amber-600/30' : (isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700' : 'bg-amber-50 text-amber-600 border border-amber-100 shadow-amber-500/20 hover:bg-amber-600 hover:text-white')}`}
               >
                 <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                 {isGISBotOpen ? 'Minimize GeoBot' : 'Launch GeoBot Analyzer'}
               </button>
            </div>
            <OperationsManager isDarkMode={isDarkMode} />
            <div className={`h-[400px] rounded-none overflow-hidden border ${isDarkMode ? 'border-slate-800' : 'border-slate-200 shadow-sm'}`}>
               <HealthMap variant="operations" isAnalyzerOpen={isGISBotOpen} onToggleAnalyzer={toggleGISBot} isDarkMode={isDarkMode} userEmail={user.email} />
            </div>
          </div>
        );
      case 'strategy':
        return <OperationalOptimizer isDarkMode={isDarkMode} />;
      case 'planning':
        return <PlanningManager isDarkMode={isDarkMode} />;
      case 'supplyChain':
        return <SupplyChainManager isDarkMode={isDarkMode} />;
      case 'pharmaIndustry':
        return <PharmaIndustryManager isDarkMode={isDarkMode} />;
      case 'preventiveHealth':
        return (
          <div className="space-y-8">
            <PreventiveHealthManager isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="preventiveHealth" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'map':
        return <HealthMap isAnalyzerOpen={isGISBotOpen} onToggleAnalyzer={toggleGISBot} isDarkMode={isDarkMode} userEmail={user.email} />;
      case 'taxonomy':
        return (
          <div className="space-y-8">
            <TaxonomyExplorer isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="taxonomy" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'marineCare':
        return (
          <div className="space-y-8">
            <MarineCareManager isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="marineCare" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'teleMedicine':
        return (
          <div className="space-y-8">
            <TeleMedicineManager isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="teleMedicine" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'healthCertificate':
      case 'phyCheckCert':
      case 'phygitalCert':
      case 'labTestReport':
        return (
          <div className="space-y-8">
            <HealthCertificateManager 
              isDarkMode={isDarkMode} 
              activeSubTab={activeTab} 
              onSelectSubTab={(tab) => setActiveTab(tab)}
              user={user}
            />
            <SuperAdminGoogleMap panelId={activeTab} user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'priceModel':
        return (
          <div className="space-y-8">
            <PriceModelManager 
              user={user} 
              setUser={setUser} 
              raciConfig={raciConfig} 
              onUpdateRACI={setRaciConfig} 
              isDarkMode={isDarkMode}
            />
            <SuperAdminGoogleMap panelId="priceModel" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'rbac':
        return (
          <div className="space-y-8">
            <RBACManager raciConfig={raciConfig} onUpdateRACI={setRaciConfig} isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="rbac" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'orcHita':
        return (
          <div className="space-y-8">
            <OrcHitaGovernance isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="orcHita" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'healthOpsHub':
        return (
          <div className="space-y-8 h-full">
            <div className={`flex items-center justify-between p-4 rounded-none border ${isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 shadow-sm'} mb-4`}>
               <div>
                  <h3 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-blue-50' : 'text-slate-800'}`}>Operational Spatial Feed</h3>
                  <p className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-400'} font-bold`}>Syncing regional logistics with secondary analyzer.</p>
               </div>
               <button 
                onClick={toggleGISBot}
                className={`flex items-center gap-2 px-4 py-2 rounded-none text-[10px] font-black uppercase tracking-widest transition-all shadow-lg ${isGISBotOpen ? 'bg-amber-600 text-white shadow-amber-600/30' : (isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700' : 'bg-amber-50 text-amber-600 border border-amber-100 shadow-amber-500/20 hover:bg-amber-600 hover:text-white')}`}
               >
                 <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                 {isGISBotOpen ? 'Minimize GeoBot' : 'Launch GeoBot Analyzer'}
               </button>
            </div>
            <OperationsManager isDarkMode={isDarkMode} />
            <div className={`h-[400px] rounded-none overflow-hidden border ${isDarkMode ? 'border-slate-800' : 'border-slate-200 shadow-sm'}`}>
               <HealthMap variant="operations" isAnalyzerOpen={isGISBotOpen} onToggleAnalyzer={toggleGISBot} isDarkMode={isDarkMode} userEmail={user.email} />
            </div>
          </div>
        );
      case 'healthGovernance':
        return (
          <div className="space-y-8">
            <OrcHitaGovernance isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="healthGovernance" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'agenticPlm':
        return (
          <div className="space-y-8">
            <AgenticAiPLM isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="agenticPlm" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      case 'agenticAssets':
        return (
          <div className="space-y-8">
            <AgenticAiAssetManagement isDarkMode={isDarkMode} />
            <SuperAdminGoogleMap panelId="agenticAssets" user={user} isDarkMode={isDarkMode} />
          </div>
        );
      default:
        return <Dashboard isDarkMode={isDarkMode} user={user} />;
    }
  };

  return (
    <MapsProviderRoot userEmail={user.email}>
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
        className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'} ${isRightPanelCollapsed ? 'mr-12' : 'mr-80'} h-screen overflow-y-auto custom-scrollbar relative transition-all duration-500`}
      >
        {isAlertActive && (
          <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-300">
            <div className="bg-rose-600 text-white px-6 py-3 rounded-none shadow-2xl flex items-center gap-3 border border-rose-400">
              <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
              <span className="text-xs font-black uppercase tracking-[0.2em]">Emergency Protocol: Area SA-3 High Inflow</span>
            </div>
          </div>
        )}

        {mapsQuotaBanner}

        {/* Top Bar - Extended Full Width */}
        <div className="w-full px-8 md:px-12 py-4 sticky top-0 backdrop-blur-md z-[60] transition-all duration-300 border-b relative overflow-hidden group border-blue-900/40 bg-gradient-to-r from-blue-950 via-indigo-950 to-blue-900">
          {/* Background Collage Image with blue gradient - overlay removed */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            <img 
              src={maritimeBg} 
              alt="NEXIS Maritime Seafarer Collage Search Bar" 
              className="w-full h-full object-cover filter contrast-[1.15] brightness-[0.85] mix-blend-overlay opacity-65 group-hover:scale-[1.02] transition-all duration-700"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="relative z-10 flex items-center justify-between">
            {/* Search Input Box with Interactive Dropdown */}
            <div ref={searchContainerRef} className="relative flex items-center gap-4 flex-1 max-w-md">
              <div className={`flex items-center gap-3 px-4 py-2 rounded-none border w-full transition-all duration-300 ${
                isDarkMode 
                  ? 'bg-slate-900/95 border-slate-800/90 focus-within:border-amber-500/80 focus-within:ring-2 focus-within:ring-amber-500/10 shadow-inner' 
                  : 'bg-white border-slate-200/90 focus-within:border-amber-500/80 focus-within:ring-2 focus-within:ring-amber-500/10 shadow-sm'
              }`}>
                <svg className={`w-4 h-4 shrink-0 transition-colors ${isDarkMode ? 'text-amber-500' : 'text-amber-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input 
                  ref={searchInputRef}
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                    setSearchSelectedIndex(0);
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setSearchSelectedIndex(prev => Math.min(prev + 1, filteredSearchModules.length - 1));
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setSearchSelectedIndex(prev => Math.max(prev - 1, 0));
                    } else if (e.key === 'Enter' && filteredSearchModules.length > 0) {
                      e.preventDefault();
                      handleSelectModule(filteredSearchModules[searchSelectedIndex].id);
                    } else if (e.key === 'Escape') {
                      setIsSearchOpen(false);
                    }
                  }}
                  placeholder="Global System Search... (⌘K)"
                  className={`bg-transparent border-none focus:ring-0 text-xs font-bold w-full placeholder:text-slate-400 focus:outline-none transition-colors ${
                    isDarkMode ? 'text-slate-100' : 'text-slate-900'
                  }`}
                />
                {searchQuery && (
                  <button 
                    onClick={() => { setSearchQuery(''); setIsSearchOpen(false); }}
                    className="text-slate-400 hover:text-slate-200 p-0.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                )}
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono text-slate-400 bg-black/20 rounded-none border border-white/10 shrink-0">⌘K</kbd>
              </div>

              {/* Autocomplete / Navigation Dropdown */}
              {isSearchOpen && (
                <div className={`absolute top-full left-0 right-0 mt-2 rounded-none shadow-2xl border backdrop-blur-xl z-50 overflow-hidden animate-in fade-in-50 slide-in-from-top-2 duration-200 ${
                  isDarkMode ? 'bg-slate-900/98 border-blue-900/50 text-slate-100' : 'bg-white/98 border-slate-200 text-slate-800'
                }`}>
                  <div className="p-2 border-b border-white/5 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
                    <span>Navigation Quick Jump</span>
                    <span>{filteredSearchModules.length} destinations</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto custom-scrollbar p-1">
                    {filteredSearchModules.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">
                        No destinations found matching "{searchQuery}"
                      </div>
                    ) : (
                      filteredSearchModules.map((item, idx) => (
                        <button
                          key={item.id}
                          onClick={() => handleSelectModule(item.id)}
                          onMouseEnter={() => setSearchSelectedIndex(idx)}
                          className={`w-full text-left px-3 py-2.5 rounded-none flex items-center justify-between gap-3 transition-colors ${
                            idx === searchSelectedIndex
                              ? (isDarkMode ? 'bg-blue-600/30 text-amber-300' : 'bg-amber-50 text-amber-900')
                              : (isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50')
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black truncate">{item.name}</span>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded-none font-black uppercase tracking-widest ${
                                item.category === 'Clinical' ? 'bg-emerald-500/20 text-emerald-400' :
                                item.category === 'Certificates' ? 'bg-amber-500/20 text-amber-400' :
                                item.category === 'Operations' ? 'bg-blue-500/20 text-blue-400' :
                                item.category === 'Governance' ? 'bg-purple-500/20 text-purple-400' :
                                'bg-slate-500/20 text-slate-400'
                              }`}>
                                {item.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.description}</p>
                          </div>
                          <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              {/* AI Assistant Label Button */}
              <button 
                onClick={() => setActiveTab('assistant')}
                className={`flex items-center gap-2 px-4 py-2 rounded-none border transition-all duration-300 group ${
                  activeTab === 'assistant' 
                    ? 'bg-amber-500 border-amber-400 text-white shadow-[0_10px_25px_rgba(245,158,11,0.2)]' 
                    : (isDarkMode ? 'bg-slate-900/95 border-slate-800 text-amber-500 hover:bg-slate-800' : 'bg-white border-slate-200 text-amber-500 hover:bg-amber-50/50')
                }`}
                title="AI Assistant"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                <span className="text-[10px] font-black uppercase tracking-widest">AI Assistant</span>
              </button>

              {/* GIS Analyzer Link in Header */}
              <button 
                onClick={toggleGISBot}
                className={`flex items-center gap-2 px-4 py-2 rounded-none border transition-all duration-300 group ${
                  isGISBotOpen 
                    ? 'bg-amber-500 border-amber-400 text-white shadow-[0_10px_25px_rgba(245,158,11,0.2)]' 
                    : (isDarkMode ? 'bg-slate-900/95 border-slate-800 text-amber-500 hover:bg-slate-800' : 'bg-white border-slate-200 text-amber-500 hover:bg-amber-50/50')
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
                className={`p-2.5 rounded-none border transition-all duration-300 group ${
                  isDarkMode 
                    ? 'bg-slate-900/95 border-slate-800 text-amber-400 hover:bg-slate-800 shadow-[0_0_15px_rgba(251,191,36,0.1)]' 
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

              {/* User Profile Navigation Link */}
              <button 
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-3 px-4 py-1.5 rounded-none border transition-all duration-300 group hover:scale-[1.02] cursor-pointer text-left ${
                  activeTab === 'profile'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-400 ring-2 ring-amber-500/20 shadow-md'
                    : (isDarkMode ? 'bg-slate-900/95 border-slate-800/90 hover:border-blue-700/80 shadow-inner' : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-sm')
                }`}
                title="View & Edit Health Profile"
              >
                <div className="text-right">
                  <p className={`text-xs font-black transition-colors ${isDarkMode ? 'text-slate-100 group-hover:text-amber-400' : 'text-slate-900 group-hover:text-amber-600'}`}>{user.fullName}</p>
                  <div className="flex items-center justify-end gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    <p className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>{user.role.replace('_', ' ')}</p>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-none bg-slate-800 flex items-center justify-center text-white font-black text-xs shadow-lg border border-white/10 shrink-0 group-hover:bg-amber-500 transition-colors">
                  {user.fullName.split(' ').map(n => n[0]).join('')}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Premium Application Header/Title Banner Area (Extended Full Width border-to-border across vertical panels) */}
        <div className={`relative overflow-hidden border-b transition-all duration-500 h-44 flex flex-col justify-end pb-8 group border-blue-900/40 bg-gradient-to-r from-blue-950 via-indigo-950 to-blue-900 ${isSidebarCollapsed ? '-ml-20' : '-ml-64'} ${isRightPanelCollapsed ? '-mr-12' : '-mr-80'}`}>
          {/* Background Collage Image with blue gradient - overlay removed */}
          <div className="absolute inset-0 z-0 overflow-hidden">
            <img 
              src={maritimeBg} 
              alt="NEXIS Maritime Seafarer Collage Header" 
              className="w-full h-full object-cover mix-blend-overlay opacity-65 filter contrast-[1.15] brightness-[0.85] group-hover:scale-[1.01] transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Header Content Wrapper compensating for negative margins to maintain grid alignment */}
          <div className={`relative z-10 w-full transition-all duration-500 ${isSidebarCollapsed ? 'pl-20' : 'pl-64'} ${isRightPanelCollapsed ? 'pr-12' : 'pr-80'}`}>
            <div className="px-8 md:px-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500 rounded-none flex items-center justify-center text-white shadow-lg shadow-amber-500/20 ring-4 ring-amber-500/15 shrink-0 transition-transform group-hover:scale-105 duration-300">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  {/* Interactive Breadcrumb Navigation */}
                  {activeTab !== 'dashboard' && (
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-200/80 mb-1.5">
                      <button 
                        onClick={() => setActiveTab('dashboard')} 
                        className="hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Return to Clinical Command Dashboard"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                        <span>Dashboard</span>
                      </button>
                      <span className="text-white/40">/</span>
                      {breadcrumbParent && (
                        <>
                          <button 
                            onClick={() => setActiveTab(breadcrumbParent.id)} 
                            className="hover:text-amber-400 transition-colors cursor-pointer"
                          >
                            {breadcrumbParent.label}
                          </button>
                          <span className="text-white/40">/</span>
                        </>
                      )}
                      <span className="text-amber-400 font-black">
                        {(() => {
                          const item = SEARCHABLE_MODULES.find(m => m.id === activeTab);
                          return item ? item.name : activeTab;
                        })()}
                      </span>
                    </div>
                  )}
                  <h1 className="text-2xl md:text-3xl font-black tracking-tighter uppercase italic text-white mb-1 drop-shadow-md">
                    NEXIS: {(() => {
                      switch (activeTab) {
                        case 'dashboard': return 'Clinical Command';
                        case 'marineCare': return 'MarineCARE';
                        case 'teleMedicine': return 'TeleMedicine';
                        case 'healthCertificate': return 'Health Certificate';
                        case 'phyCheckCert': return 'PhyCheck & Cert';
                        case 'phygitalCert': return 'Phygital Certificate';
                        case 'labTestReport': return 'Lab Test Report';
                        case 'assistant': return 'AI Assistant';
                        case 'healthOpsHub': return 'Health Ops Hub';
                        case 'operations': return 'Operations';
                        case 'planning': return 'Planning';
                        case 'pharmaIndustry': return 'Pharma Control';
                        case 'healthGovernance': return 'Health Governance';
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
                        case 'healthCertificate': return 'Physical examinations, verifiable phygital tokens, laboratory diagnostic reports, and clinical certifications';
                        case 'phyCheckCert': return 'Physical fitness evaluations, biometric data collection, clinical reviews, and STCW/ILO certifications';
                        case 'phygitalCert': return 'Sovereign NFC-enabled digital health passports, cryptographic proofs, and tamper-proof verification';
                        case 'labTestReport': return 'Laboratory pathology panels, toxicology screening, specimen diagnostics, and authenticated reports';
                        case 'assistant': return 'Secure medical diagnostics and automated consultation support';
                        case 'healthOpsHub': return 'Global regional logistics, strategic operations, and pharmaceutical production control';
                        case 'operations': return 'Global regional logistics and emergency response coordination';
                        case 'planning': return 'Roster optimizations, system lineage, and long-term forecasts';
                        case 'pharmaIndustry': return 'Supply-chain integrations, asset compliance, and batch trackers';
                        case 'healthGovernance': return 'Sovereign compliance, agentic PLM, asset orchestration, and protocol lineage';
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
              <div className="bg-slate-950/60 border border-white/10 px-4 py-2 rounded-none backdrop-blur-md flex items-center gap-2 self-start md:self-auto text-[10px] font-black uppercase tracking-widest text-blue-300">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span>Secured Workspace Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area with perfect padding and max-width column centering */}
        <div className="max-w-5xl mx-auto px-8 md:px-12 pt-8 pb-32">
          <div className={isDarkMode ? 'dark-theme-content' : ''}>
            <AppErrorBoundary
              resetKey={activeTab}
              fallbackTitle="Module Loading Error"
              onReset={() => setActiveTab('dashboard')}
            >
              {renderContent()}
            </AppErrorBoundary>
          </div>
        </div>

        {/* Global GeoBot Analyzer Window */}
        <div 
          style={{
            left: isSidebarCollapsed ? '100px' : '260px',
            right: isRightPanelCollapsed ? '60px' : '340px',
          }}
          className={`fixed bottom-0 z-[100] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isGISBotOpen ? 'h-[60vh]' : 'h-0'
          } px-8`}
        >
          {isGISBotOpen && (
            <div className="flex flex-col h-full bg-slate-900 rounded-none shadow-[0_-20px_80px_rgba(0,0,0,0.4)] border-t border-x border-white/10 overflow-hidden animate-in slide-in-from-bottom duration-700">
              <div className="px-10 py-6 border-b border-white/5 flex items-center justify-between bg-[#0A1221] backdrop-blur-3xl">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-amber-500 rounded-none flex items-center justify-center text-white shadow-2xl shadow-amber-500/20">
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
                    <a 
                      href="https://geobots.xyz/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-none flex items-center justify-center text-slate-400 hover:bg-white/5 transition-all border border-white/10"
                      title="Open in Full Window"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </a>
                    <button 
                      onClick={toggleGISBot}
                      className="w-10 h-10 rounded-none flex items-center justify-center text-rose-400 hover:bg-rose-500/10 transition-all border border-rose-500/20"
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
    </MapsProviderRoot>
  );
};

export default App;
