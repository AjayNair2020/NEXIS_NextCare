
import React, { useState } from 'react';
import { User, DynamicRACI, Role } from '../types';
// @ts-ignore
import maritimeBg from '../src/assets/images/maritime_collage_bg_1783251133035.jpg';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User;
  onLogout: () => void;
  raciConfig: DynamicRACI;
  isDarkMode?: boolean;
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  status: 'active' | 'maintenance' | 'scheduled';
  subItems?: MenuItem[];
}

const ROLES: Role[] = ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'];

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout, raciConfig, isDarkMode, isCollapsed, setIsCollapsed }) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['healthCertificate', 'healthOpsHub', 'healthGovernance']));
  const [isProfileExpanded, setIsProfileExpanded] = useState(true);

  const menuItems: MenuItem[] = [
    { id: 'dashboard', label: 'Dashboard', status: 'active', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'marineCare', label: 'MarineCARE', status: 'active', icon: 'M12 8a3 3 0 100-6 3 3 0 000 6zm0 0v10m-6-6a6 6 0 0012 0m-9 10h6' },
    { id: 'teleMedicine', label: 'TeleMedicine', status: 'active', icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
    { 
      id: 'healthCertificate', 
      label: 'Health Certificate', 
      status: 'active', 
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      subItems: [
        { id: 'phyCheckCert', label: 'PhyCheck & Certificate', status: 'active', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
        { id: 'phygitalCert', label: 'Phygital Certificate', status: 'active', icon: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z' },
        { id: 'labTestReport', label: 'Lab Test Report', status: 'active', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
      ]
    },
    { 
      id: 'healthOpsHub', 
      label: 'Health Ops Hub', 
      status: 'active', 
      icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 v2M7 7h10',
      subItems: [
        { id: 'operations', label: 'Field Operations', status: 'active', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
        { id: 'planning', label: 'Strategic Planning', status: 'active', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z' },
        { id: 'pharmaIndustry', label: 'Pharma MES/ERP', status: 'active', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16' },
      ]
    },
    { 
      id: 'healthGovernance', 
      label: 'Health Governance', 
      status: 'active', 
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944',
      subItems: [
        { id: 'orcHita', label: 'ORC.HITA Governance', status: 'active', icon: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9' },
        { id: 'agenticPlm', label: 'AgenticAi PLM', status: 'active', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
        { id: 'agenticAssets', label: 'AgenticAI SAM/HAM', status: 'active', icon: 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z' },
        { id: 'strategy', label: 'AI Optimizer', status: 'scheduled', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
        { id: 'map', label: 'Health Map', status: 'active', icon: 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7' },
        { id: 'supplyChain', label: 'Supply Chain', status: 'maintenance', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
      ]
    },
    { id: 'appointments', label: 'Appointments', status: 'active', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'taxonomy', label: 'Knowledge Hub', status: 'active', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { id: 'preventiveHealth', label: 'Preventive Health', status: 'scheduled', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
    { id: 'profile', label: 'Health Profile', status: 'active', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: 'priceModel', label: 'Price Model', status: 'active', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  const toggleGroup = (id: string) => {
    const next = new Set(expandedGroups);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedGroups(next);
  };

  const checkAccess = (id: string, subItems?: MenuItem[]): boolean => {
    const roles = raciConfig[id as keyof DynamicRACI];
    const directAccess = roles ? roles.includes(user.role) : false;
    if (subItems && subItems.length > 0) {
      const anySubHasAccess = subItems.some(sub => checkAccess(sub.id, sub.subItems));
      return directAccess || anySubHasAccess;
    }
    return directAccess;
  };

  const renderMenuItem = (item: MenuItem, isSubItem: boolean = false) => {
    if (!checkAccess(item.id, item.subItems)) return null;

    const hasSubItems = item.subItems && item.subItems.length > 0;
    const isExpanded = expandedGroups.has(item.id);
    const isExactActive = activeTab === item.id;
    const isChildActive = !!(hasSubItems && item.subItems?.some(s => s.id === activeTab));
    const isActive = isExactActive || isChildActive;

    return (
      <div key={item.id} className="w-full">
        <button
          onClick={() => {
            if (hasSubItems) {
              if (!expandedGroups.has(item.id)) {
                setExpandedGroups(prev => new Set([...prev, item.id]));
              }
              const firstAllowedSub = item.subItems?.find(s => checkAccess(s.id));
              if (!item.subItems?.some(s => s.id === activeTab)) {
                if (firstAllowedSub) {
                  setActiveTab(firstAllowedSub.id);
                } else {
                  setActiveTab(item.id);
                }
              } else {
                toggleGroup(item.id);
              }
            } else {
              setActiveTab(item.id);
            }
          }}
          title={isCollapsed ? item.label : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-none transition-all duration-300 group relative ${
            isExactActive
              ? (isDarkMode ? 'bg-blue-600/30 text-blue-100 font-bold border border-blue-500/30' : 'bg-amber-50 text-amber-700 font-bold shadow-sm')
              : isChildActive
                ? (isDarkMode ? 'bg-blue-900/25 text-amber-300 font-semibold border border-amber-500/25' : 'bg-amber-50/60 text-amber-800 font-semibold')
                : (isDarkMode ? 'text-blue-400 hover:bg-white/5 hover:text-blue-50' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700')
          } ${isCollapsed ? 'justify-center' : ''} ${isSubItem ? 'pl-8 py-1.5' : ''}`}
        >
          <div className={`p-1.5 rounded-none transition-colors shrink-0 relative ${
            isExactActive 
              ? 'bg-amber-500 text-white shadow-lg' 
              : isChildActive 
                ? 'bg-amber-500/80 text-white shadow-md' 
                : (isDarkMode ? 'bg-[#1a263e] text-blue-400 group-hover:text-blue-300' : 'bg-slate-100 text-slate-400 group-hover:text-slate-600')
          }`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
            </svg>
          </div>
          {!isCollapsed && (
            <div className="flex-1 flex items-center justify-between min-w-0">
              <span className={`text-sm truncate ${isSubItem ? 'text-xs' : ''}`}>{item.label}</span>
              {hasSubItems && (
                <svg className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
              )}
            </div>
          )}
        </button>
        {!isCollapsed && hasSubItems && isExpanded && (
          <div className="mt-1 space-y-1 animate-in slide-in-from-top-1 duration-200">
            {item.subItems?.map(sub => renderMenuItem(sub, true))}
          </div>
        )}
      </div>
    );
  };

  const canAccessRBAC = checkAccess('rbac');

  return (
    <div className={`${isCollapsed ? 'w-20' : 'w-64'} border-r flex flex-col h-screen fixed left-0 top-0 z-50 transition-all duration-500 ease-in-out group ${isDarkMode ? 'bg-[#111d2b] border-blue-900/40 shadow-[4px_0_40px_rgba(0,0,0,0.3)]' : 'bg-white border-slate-200 shadow-[4px_0_24px_rgba(0,0,0,0.02)]'}`}>
      
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={`absolute -right-3 top-8 w-6 h-6 rounded-full border bg-white flex items-center justify-center shadow-md text-slate-400 hover:text-amber-500 hover:border-amber-500 transition-all z-50 ${isCollapsed ? 'rotate-180' : ''}`}
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
      </button>

      <div className={`p-6 flex items-center gap-3 overflow-hidden relative ${isCollapsed ? 'justify-center px-4' : ''} border-b ${isDarkMode ? 'border-blue-900/30' : 'border-slate-100'}`}>
        {/* Background Collage Image */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img 
            src={maritimeBg} 
            alt="NEXIS Maritime Seafarer Collage Menu Header" 
            className="w-full h-full object-cover opacity-20 filter contrast-[1.05] brightness-[0.8] transition-transform duration-700 hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${isDarkMode ? 'from-[#111d2b] via-[#111d2b]/85 to-transparent' : 'from-white via-white/85 to-transparent'}`}></div>
        </div>

        <div 
          onClick={() => setActiveTab('dashboard')}
          className={`relative z-10 flex items-center gap-3 w-full cursor-pointer group/logo ${isCollapsed ? 'justify-center' : 'justify-start'}`}
          title="Return to Clinical Command Dashboard"
        >
          <div className="w-10 h-10 bg-amber-500 rounded-none flex items-center justify-center text-white shadow-lg shrink-0 ring-4 ring-amber-500/10 transition-transform group-hover/logo:scale-110">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          {!isCollapsed && (
            <h1 className={`text-xl font-black tracking-tighter uppercase italic transition-all duration-300 group-hover/logo:text-amber-500 ${isDarkMode ? 'text-blue-50' : 'text-slate-800'}`}>NEXIS: MarineCare+</h1>
          )}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        {menuItems.map(item => renderMenuItem(item))}
      </nav>

      <div className={`p-4 border-t transition-all ${isDarkMode ? 'border-blue-900/30' : 'border-slate-100'}`}>
        <div className={`rounded-none p-5 border relative overflow-hidden group shadow-inner transition-all duration-500 ${isDarkMode ? 'bg-[#1a263e] border-blue-800' : 'bg-slate-50 border-slate-100'} ${isCollapsed ? 'p-3 items-center flex flex-col gap-4' : ''}`}>
          
          {!isCollapsed && (
            <button 
              onClick={() => setIsProfileExpanded(!isProfileExpanded)}
              className="absolute top-4 right-4 text-slate-400 hover:text-amber-500 transition-colors z-10"
            >
              <svg className={`w-4 h-4 transition-transform duration-300 ${isProfileExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
            </button>
          )}

          <div className="absolute -right-2 -bottom-2 w-12 h-12 bg-amber-500/5 rounded-full group-hover:scale-150 transition-transform"></div>
          
          {!isCollapsed ? (
            <>
              <div className="flex items-center gap-3 mb-1">
                 <div className="w-8 h-8 rounded-none bg-[#23324a] border border-blue-700/30 flex items-center justify-center text-white font-black text-[10px]">
                    {user.fullName.split(' ').map(n => n[0]).join('')}
                 </div>
                 {isProfileExpanded && (
                   <div className="animate-in fade-in slide-in-from-left-1">
                     <p className={`text-sm font-bold truncate transition-colors ${isDarkMode ? 'text-blue-50' : 'text-slate-800'}`}>{user.fullName}</p>
                     <p className="text-[9px] font-black text-amber-500 uppercase tracking-widest">{user.role.replace('_', ' ')}</p>
                   </div>
                 )}
              </div>

              {isProfileExpanded && (
                <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300 space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-blue-300/50 uppercase tracking-widest mb-1">Session Protocol</p>
                    <p className={`text-[10px] font-medium italic ${isDarkMode ? 'text-blue-200/40' : 'text-slate-500'}`}>Biometric Lock: Active</p>
                  </div>
                  
                  {canAccessRBAC && (
                    <button 
                      onClick={() => setActiveTab('rbac')}
                      className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-none text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'rbac' ? 'bg-amber-500 text-white shadow-lg' : (isDarkMode ? 'bg-white/5 text-blue-200 hover:text-amber-400' : 'bg-white border border-slate-200 text-slate-500 hover:text-amber-600')}`}
                    >
                      RBAC Console
                    </button>
                  )}

                  <button 
                    onClick={onLogout}
                    className="text-[10px] font-black text-rose-500 hover:text-rose-400 uppercase tracking-widest flex items-center gap-1.5 group/logout"
                  >
                    Terminate Session
                    <svg className="w-3 h-3 group-hover/logout:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg>
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4 flex flex-col items-center">
              <div className="w-8 h-8 rounded-none bg-[#23324a] flex items-center justify-center text-white font-black text-[10px]">
                {user.fullName.split(' ').map(n => n[0]).join('')}
              </div>
              <button 
                onClick={onLogout}
                title="Terminate Session"
                className="w-8 h-8 rounded-none bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7" /></svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
