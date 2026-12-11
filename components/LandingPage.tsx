
import React, { useState } from 'react';
import { User, Role, DynamicRACI } from '../types';
import { SUPER_ADMIN_EMAIL, INITIAL_RACI } from '../constants';
import { UniversalPaymentGateway } from './UniversalPaymentGateway';
// @ts-ignore
import maritimeBg from '../src/assets/images/maritime_collage_bg_1783251133035.jpg';

interface LandingPageProps {
  onLogin: (user: User, customRaci?: DynamicRACI) => void;
}

const GoogleLogo = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z" />
  </svg>
);

const AppleLogo = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.05 20.28c-.98.95-2.05 1.78-3.4 1.78-1.32 0-1.78-.85-3.48-.85s-2.18.82-3.48.82c-1.32 0-2.52-.92-3.55-2.42-2.12-3.05-1.62-7.52.42-10.42 1.02-1.45 2.52-2.35 4.12-2.35 1.25 0 2.42.88 3.2 1.05 1 .2 2.38-1.02 3.82-1.02 1.6 0 2.92.85 3.7 2 .1.12-1.52.88-1.52 2.65 0 2.12 1.72 2.88 1.72 2.88a7.02 7.02 0 0 1-.95 2.72c-.52.75-1.08 1.5-2.1 2.5zM12.02 5.5c-.1.01-1.32.18-2.22-1.12-1-1.45-.18-2.88-.12-2.98.15-.15 1.45-.1 2.38 1.15.82 1.12.05 2.85-.04 2.95z" />
  </svg>
);

const MicrosoftLogo = () => (
  <svg className="w-6 h-6" viewBox="0 0 23 23">
    <path fill="#f3f3f3" d="M0 0h23v23H0z" />
    <path fill="#f25022" d="M1 1h10v10H1z" />
    <path fill="#7fba00" d="M12 1h10v10H12z" />
    <path fill="#00a1f1" d="M1 12h10v10H1z" />
    <path fill="#ffb900" d="M12 12h10v10H12z" />
  </svg>
);

const StripeLogo = () => (
  <svg className="w-12 h-5" viewBox="0 0 40 16" fill="#635bff"><path d="M40 8.6c0-2.8-1.3-4.5-3.6-4.5-2.1 0-3.5 1.4-3.5 3.7 0 3.2 2 4.4 4.3 4.4 1 0 2-.2 2.7-.6v-2.1c-.7.3-1.4.4-2.1.4-1.3 0-2.3-.5-2.4-1.8h7c0-.1.1-.3.1-.5zm-4.6-2.1c0-1 .6-1.5 1.1-1.5s1.1.5 1.1 1.5h-2.2zm-9.3-2.2c-1.1 0-1.8.5-2.1.9l-.1-.7h-2.3v10.9h2.5v-7c.4-.7 1.2-1 1.9-1 .1 0 .3 0 .4.1V4.3h-.3zm-6 3.5c0-2-1.3-3.7-3.5-3.7-1.1 0-1.9.5-2.2 1l-.1-.7h-2.3V14h2.5V11.2c.4.6 1.1 1.1 2.3 1.1 2.1 0 3.3-1.6 3.3-3.6zm-2.5.1c0 1.2-.7 1.9-1.5 1.9s-1.4-.7-1.4-1.9c0-1.3.6-2 1.4-2s1.5.7 1.5 2zM11.3 5.4c-.6-.7-1.4-1.1-2.4-1.1-2.1 0-3.4 1.7-3.4 3.7 0 2.2 1.4 3.7 3.5 3.7 1 0 1.7-.3 2.3-.9v3h2.5V4.3h-2.5v1.1zm-2.3 4c-1 0-1.4-.8-1.4-1.7s.5-1.7 1.4-1.7 1.4.8 1.4 1.7-.5 1.7-1.4 1.7zM4.1 3.5V1.2C3.3 1.3 2.5 1.8 2.5 3.3V4h-1.3v2h1.3v4.6c0 1.5.8 2.3 2.2 2.3.5 0 1-.1 1.4-.2v-2c-.3 0-.5.1-.7.1-.5 0-.7-.2-.7-.7V6h1.4V4h-1.4c-.1-.2-.1-.4-.1-.5z" /></svg>
);

const PaypalLogo = () => (
  <svg className="w-12 h-6" viewBox="0 0 24 24" fill="#003087"><path d="M20.067 6.378c.496 2.487.132 4.41-1.135 5.892-1.215 1.423-2.937 2.124-5.12 2.115l-.43-.002-.562.001-.84 5.31-.05.31-.01.07h-3.435l.01-.06.84-5.32c.045-.285.29-.49.578-.49H11.5c3.27 0 5.462-1.536 6.136-4.636.216-.99.19-1.834-.075-2.534-.23-.61-.61-.95-1.15-1.16-.27-.11-.64-.2-1.03-.24l.03-.18h3.84c.32 0 .58.21.64.52l.22 1.11z" /><path fill="#009cde" d="M11.5 13.684l-.578 3.655h.442l.578-3.655H11.5z" /></svg>
);

const MODULE_METADATA = [
  { id: 'dashboard', name: 'Clinical Command Center', category: 'Clinical Suite', desc: 'Real-time telemetry and predictive seafarer briefs.' },
  { id: 'assistant', name: 'AI Clinical Copilot', category: 'Clinical Suite', desc: 'Symptom-mapping diagnostics and active assistance.' },
  { id: 'appointments', name: 'Roster & Consult Scheduler', category: 'Clinical Suite', desc: 'Appointment dispatch and clinical practitioner logs.' },
  { id: 'marineCare', name: 'MarineCARE Seafarer Wellness', category: 'Clinical Suite', desc: 'Vessel health monitoring and fitness indices.' },
  { id: 'preventiveHealth', name: 'Proactive Risk Screenings', category: 'Clinical Suite', desc: 'Dynamic patient risk scoring and alert pipelines.' },
  { id: 'operations', name: 'Field Emergency Dispatch', category: 'Logistics Suite', desc: 'Regional ambulance routes and stress telemetry.' },
  { id: 'planning', name: 'Strategic Capacity Optimization', category: 'Logistics Suite', desc: 'Resource stress forecasts and supply-demand ratios.' },
  { id: 'supplyChain', name: 'Maritime SCM Control', category: 'Logistics Suite', desc: 'Logistics tracking, audits, and carrier handshakes.' },
  { id: 'pharmaIndustry', name: 'Pharma MES/ERP Integration', category: 'Logistics Suite', desc: 'Production batches, stock thresholds, and formulas.' },
  { id: 'map', name: 'GIS Spatial Maps', category: 'Logistics Suite', desc: 'Geographic clustering and emergency hotspots.' },
  { id: 'orcHita', name: 'ORC.HITA Compliance Ledger', category: 'Governance Suite', desc: 'Decentralized citizen auditing and regulatory KPIs.' },
  { id: 'agenticPlm', name: 'Agentic Product Lifecycle (PLM)', category: 'Governance Suite', desc: 'Validation runs, compliance checks, and model logs.' },
  { id: 'agenticAssets', name: 'Sovereign SAM/HAM Assets', category: 'Governance Suite', desc: 'AI hardware cluster metrics and software stacks.' },
  { id: 'strategy', name: 'AI Cost & Latency Optimizer', category: 'Governance Suite', desc: 'Heuristic-driven budget tuners and latency monitors.' },
  { id: 'rbac', name: 'RACI Security Console', category: 'Governance Suite', desc: 'Sovereign permission maps and dynamic overrides.' },
];

const isStandardForPlan = (plan: string, moduleId: string) => {
  const foundationStandard = ['dashboard', 'assistant', 'appointments', 'marineCare', 'preventiveHealth', 'profile'];
  const regionalStandard = [...foundationStandard, 'operations', 'planning', 'map', 'supplyChain', 'priceModel'];
  
  if (plan === 'foundation') {
    return foundationStandard.includes(moduleId);
  }
  if (plan === 'regional') {
    return regionalStandard.includes(moduleId);
  }
  return true; // Enterprise includes all
};

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginMode, setLoginMode] = useState<'staff' | 'patient'>('patient');
  const [registrationStep, setRegistrationStep] = useState<'login' | 'details' | 'tiers' | 'payment'>('login');
  const [fullName, setFullName] = useState('');
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [showUpiGateway, setShowUpiGateway] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<'stripe_card' | 'paypal' | 'rupay' | 'razorpay' | 'paytm' | 'upi_qr' | 'direct_card'>('upi_qr');
  
  // Custom interactive RBAC matrix states
  const [selectedRole, setSelectedRole] = useState<Role>('PATIENT');
  const [raciConfig, setRaciConfig] = useState<DynamicRACI>({ ...INITIAL_RACI });
  const [customOverrides, setCustomOverrides] = useState<string[]>([]);

  const handleSelectTier = (tierId: string) => {
    setSelectedTier(tierId);
    setCustomOverrides([]);
    
    let defaultRole: Role = 'PATIENT';
    if (tierId === 'regional') {
      defaultRole = 'CLINICAL_LEAD';
    } else if (tierId === 'enterprise') {
      defaultRole = 'SUPER_ADMIN';
    }
    setSelectedRole(defaultRole);
    setCustomRaciForRoleAndPlan(defaultRole, tierId);
  };

  const handleRoleChange = (role: Role) => {
    setSelectedRole(role);
    setCustomRaciForRoleAndPlan(role, selectedTier || 'foundation');
  };

  const setCustomRaciForRoleAndPlan = (role: Role, plan: string) => {
    const updatedRaci = { ...INITIAL_RACI };
    
    // Auto-adjust permissions: add the selectedRole to modules that are standard for the plan
    MODULE_METADATA.forEach(module => {
      const currentRoles = [...(INITIAL_RACI[module.id as keyof DynamicRACI] || [])];
      const isStandard = isStandardForPlan(plan, module.id);
      
      let newRoles = currentRoles;
      if (isStandard) {
        if (!newRoles.includes(role)) {
          newRoles.push(role);
        }
      } else {
        newRoles = newRoles.filter(r => r !== role);
      }
      
      updatedRaci[module.id as keyof DynamicRACI] = newRoles;
    });
    
    setRaciConfig(updatedRaci);
    setCustomOverrides([]);
  };

  const toggleModuleAccess = (moduleId: string) => {
    const currentRoles = raciConfig[moduleId as keyof DynamicRACI] || [];
    let newRoles: Role[];
    if (currentRoles.includes(selectedRole)) {
      newRoles = currentRoles.filter(r => r !== selectedRole);
    } else {
      newRoles = [...currentRoles, selectedRole];
    }
    
    const updatedRaci = {
      ...raciConfig,
      [moduleId]: newRoles
    };
    setRaciConfig(updatedRaci);
    
    const isCurrentlyGranted = newRoles.includes(selectedRole);
    const standardForPlan = isStandardForPlan(selectedTier || 'foundation', moduleId);
    
    if (isCurrentlyGranted && !standardForPlan) {
      if (!customOverrides.includes(moduleId)) {
        setCustomOverrides([...customOverrides, moduleId]);
      }
    } else {
      setCustomOverrides(customOverrides.filter(id => id !== moduleId));
    }
  };

  const getRaciLabel = (role: Role, moduleId: string) => {
    const isGranted = raciConfig[moduleId as keyof DynamicRACI]?.includes(role);
    if (!isGranted) return '—';
    
    // Give beautiful realistic designations
    if (role === 'SUPER_ADMIN') return 'A'; // Accountable
    if (moduleId === 'rbac' || moduleId === 'orcHita' || moduleId === 'agenticAssets') {
      return 'C';
    }
    if (role === 'CLINICAL_LEAD') {
      return ['dashboard', 'assistant', 'appointments', 'taxonomy', 'healthGovernance'].includes(moduleId) ? 'R' : 'C';
    }
    if (role === 'LOGISTICS_CHIEF') {
      return ['operations', 'planning', 'supplyChain', 'pharmaIndustry', 'map', 'agenticAssets'].includes(moduleId) ? 'R' : 'C';
    }
    return 'I'; // Informed / Guest patient
  };

  const getRaciBadgeColor = (label: string) => {
    switch (label) {
      case 'A': return 'bg-amber-500/10 border border-amber-500/30 text-amber-400';
      case 'R': return 'bg-blue-500/10 border border-blue-500/30 text-blue-400';
      case 'C': return 'bg-purple-500/10 border border-purple-500/30 text-purple-400';
      case 'I': return 'bg-slate-500/10 border border-slate-500/20 text-slate-400';
      default: return 'text-slate-600';
    }
  };

  const getTierPrice = () => {
    let basePrice = 2499;
    if (selectedTier === 'regional') basePrice = 8999;
    if (selectedTier === 'enterprise') basePrice = 24500;
    
    return basePrice + (customOverrides.length * 150);
  };

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    let role: Role = selectedRole || 'PATIENT';
    let name = fullName || 'Guest User';
    
    if (email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      role = 'SUPER_ADMIN';
      name = 'Admin Ajay';
    } else if (email.toLowerCase().includes('clinical')) {
      role = 'CLINICAL_LEAD';
      name = 'Dr. Sarah Jenkins';
    } else if (email.toLowerCase().includes('logistics')) {
      role = 'LOGISTICS_CHIEF';
      name = 'Chief Marcus Wright';
    }

    onLogin({
      id: Date.now().toString(),
      email: email || `${role.toLowerCase()}@nextcare.internal`,
      fullName: name,
      role
    }, raciConfig);
  };

  const handleSocialAuth = (provider: 'Google' | 'Apple' | 'Microsoft') => {
    const simulatedEmail = email || (provider === 'Google' ? 'oauth.user@gmail.com' : provider === 'Apple' ? 'oauth.user@icloud.com' : 'oauth.user@outlook.com');
    
    let role: Role = 'PATIENT';
    let name = provider + ' User';

    if (simulatedEmail.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      role = 'SUPER_ADMIN';
      name = 'Admin Ajay';
    }

    onLogin({
      id: `social-${Date.now()}`,
      email: simulatedEmail,
      fullName: name,
      role,
      avatar: `https://i.pravatar.cc/150?u=${provider}`
    });
  };

  const tiers = [
    { id: 'foundation', name: 'Foundation Portal', price: '$2,499', features: ['Core Clinical Dashboard', 'Clinical AI Assistant', 'Rosters & Scheduling', 'Health Wellness Program'] },
    { id: 'regional', name: 'Regional Command', price: '$8,999', features: ['All Foundation Features', 'Emergency Field Dispatch', 'Strategic Analytics', 'GIS Interactive Maps'] },
    { id: 'enterprise', name: 'Enterprise Sovereignty', price: '$24,500', features: ['All Regional Features', 'Pharma MES/ERP Integration', 'ORC.HITA Ledger Hub', 'SAM/HAM Sovereignty Controls'] },
  ];

  const renderContent = () => {
    if (registrationStep === 'details') {
      return (
        <div className="space-y-6 animate-in slide-in-from-right duration-500">
          <input 
            type="text" 
            placeholder="Legal Identity Name" 
            required
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-slate-200 rounded-none px-6 py-4 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-[#FF9933]/20 focus:border-[#FF9933]/50 transition-all outline-none"
          />
          <input 
            type="email" 
            placeholder="ID Vector / Email" 
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-slate-200 rounded-none px-6 py-4 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-[#FF9933]/20 focus:border-[#FF9933]/50 transition-all outline-none"
          />
          <button 
            onClick={() => {
              handleSelectTier('foundation');
              setRegistrationStep('tiers');
            }}
            className="w-full py-5 font-black uppercase tracking-[0.3em] rounded-none bg-[#FF9933] text-white hover:bg-[#E68A2E] shadow-xl transition-all"
          >
            Configure Access Plan
          </button>
          <button onClick={() => setRegistrationStep('login')} className="w-full text-[10px] font-black uppercase text-slate-400 tracking-widest hover:text-slate-600 transition-colors">Back to Sync</button>
        </div>
      );
    }

    if (registrationStep === 'tiers') {
      return (
        <div className="space-y-8 animate-in slide-in-from-right duration-500 text-slate-800">
          {/* Section A: Tier Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map(tier => {
              const isSelected = selectedTier === tier.id;
              return (
                <button 
                  key={tier.id}
                  onClick={() => handleSelectTier(tier.id)}
                  className={`relative p-6 rounded-none text-left transition-all group border ${
                    isSelected 
                      ? 'bg-slate-900 text-white border-[#FF9933] shadow-[0_15px_40px_rgba(255,153,51,0.15)] scale-[1.01]' 
                      : 'bg-white text-slate-800 border-slate-100 hover:border-slate-300 hover:shadow-lg'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-none ${
                        isSelected ? 'bg-[#FF9933] text-white' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {tier.id.toUpperCase()}
                      </span>
                      <h4 className="text-lg font-black uppercase italic mt-2">{tier.name}</h4>
                    </div>
                    <span className="text-xl font-black text-[#FF9933]">{tier.price}</span>
                  </div>
                  <ul className="space-y-2 mt-4 border-t pt-4 border-slate-100/10">
                    {tier.features.map((feat, idx) => (
                      <li key={idx} className="text-[10px] font-medium flex items-center gap-2">
                        <span className="w-1 h-1 bg-[#FF9933] rounded-full"></span>
                        {feat}
                      </li>
                    ))}
                  </ul>
                  {isSelected && (
                    <div className="absolute top-4 right-4 w-2 h-2 bg-[#FF9933] rounded-full animate-ping"></div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Section B: Role Selector */}
          <div className="p-6 bg-slate-50 border border-slate-100 rounded-none">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">Requested Identity Role Level</h4>
            <p className="text-[11px] text-slate-500 mb-4">Sovereign roles dictate standard workflow priorities. Overrides route to respective authorities.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(['PATIENT', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'SUPER_ADMIN'] as Role[]).map(role => (
                <button
                  key={role}
                  onClick={() => handleRoleChange(role)}
                  className={`py-3 px-4 rounded-none text-xs font-black uppercase tracking-wider transition-all border ${
                    selectedRole === role 
                      ? 'bg-[#FF9933] text-white border-transparent shadow-md' 
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {role.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Section C: Dynamic Access Control Matrix */}
          <div className="p-6 bg-white border border-slate-100 rounded-none">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-2">
              <div>
                <h4 className="text-sm font-black uppercase text-slate-900 tracking-wider">RACI Permission Matrix customization</h4>
                <p className="text-[11px] text-slate-500">Configure custom menu groups & tools access. Green ticks map instant deployment; orange flags route for approvals.</p>
              </div>
              <div className="flex gap-2">
                <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-none flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></span>
                  {customOverrides.length} Custom Overrides
                </span>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[350px] custom-scrollbar border border-slate-100 rounded-none">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="p-4">Application Menu Group / Tool</th>
                    <th className="p-4">Category</th>
                    <th className="p-4 text-center">RACI Status</th>
                    <th className="p-4 text-center">Custom Requested Access</th>
                    <th className="p-4">Approval Sign-off routing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MODULE_METADATA.map(mod => {
                    const isGranted = raciConfig[mod.id as keyof DynamicRACI]?.includes(selectedRole);
                    const isStandard = isStandardForPlan(selectedTier || 'foundation', mod.id);
                    const raciLabel = getRaciLabel(selectedRole, mod.id);
                    
                    return (
                      <tr key={mod.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <div className="font-bold text-slate-900">{mod.name}</div>
                          <div className="text-[10px] text-slate-400">{mod.desc}</div>
                        </td>
                        <td className="p-4 font-semibold text-[10px] uppercase text-slate-500">{mod.category}</td>
                        <td className="p-4 text-center">
                          {isGranted ? (
                            <span className={`inline-block px-2.5 py-0.5 rounded-none text-[10px] font-black ${getRaciBadgeColor(raciLabel)}`}>
                              {raciLabel}
                            </span>
                          ) : (
                            <span className="text-slate-300 font-bold">—</span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => toggleModuleAccess(mod.id)}
                            className={`p-2 rounded-none transition-all ${
                              isGranted 
                                ? 'bg-emerald-500 text-white shadow-sm' 
                                : 'bg-slate-100 text-slate-300 hover:bg-slate-200'
                            }`}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                        </td>
                        <td className="p-4">
                          {isGranted && !isStandard ? (
                            <div className="flex items-center gap-1.5 text-amber-600 font-bold text-[10px] uppercase tracking-wider">
                              <svg className="w-3.5 h-3.5 shrink-0 animate-pulse text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                              <span>
                                {mod.category.includes('Logistics') ? 'Awaiting Logistics Chief approval' : mod.category.includes('Clinical') ? 'Awaiting Clinical Lead approval' : 'Awaiting Super Admin cryptographic sign-off'}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[10px] uppercase tracking-wider">
                              <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>Auto-Approved on Payment</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section D: Approval Chain Map & Surcharges */}
          <div className="p-8 bg-slate-950 text-white rounded-none border border-blue-900/30 relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl"></div>
            
            <h4 className="text-[10px] font-black uppercase text-blue-400 tracking-widest mb-6">RACI access Approval Routing Chain</h4>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 border-b border-blue-900/20 pb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-none bg-slate-900 border border-white/5 flex items-center justify-center text-white font-black text-xs shadow-md">1</div>
                <div>
                  <div className="text-xs font-black uppercase text-slate-400 tracking-wider">Transaction</div>
                  <div className="text-sm font-bold text-white">Payment Settled</div>
                </div>
              </div>
              <div className="hidden md:block text-slate-600 font-black">➔</div>
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-none border flex items-center justify-center font-black text-xs shadow-md transition-colors ${
                  customOverrides.length > 0 ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                }`}>2</div>
                <div>
                  <div className="text-xs font-black uppercase text-slate-400 tracking-wider">Compliance Routing</div>
                  <div className="text-sm font-bold text-white">
                    {customOverrides.length > 0 ? 'Role Lead Validation' : 'Auto-Pass Handshake'}
                  </div>
                </div>
              </div>
              <div className="hidden md:block text-slate-600 font-black">➔</div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-none bg-slate-900 border border-white/5 flex items-center justify-center text-white font-black text-xs shadow-md">3</div>
                <div>
                  <div className="text-xs font-black uppercase text-slate-400 tracking-wider">Sovereign Sync</div>
                  <div className="text-sm font-bold text-white">Provisioned Access</div>
                </div>
              </div>
            </div>

            {/* Total Calculation & Next button */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-left">
                <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Calculated Premium Invoice</div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black text-[#FF9933]">${getTierPrice().toLocaleString()}</span>
                  <span className="text-xs text-slate-400 font-bold uppercase">/ MONTH</span>
                </div>
                {customOverrides.length > 0 && (
                  <p className="text-[10px] text-slate-500 font-medium mt-1">
                    Includes Base price + {customOverrides.length} requested overrides (${customOverrides.length * 150}/mo)
                  </p>
                )}
              </div>
              
              <div className="flex gap-4 w-full md:w-auto">
                <button 
                  onClick={() => setRegistrationStep('details')} 
                  className="px-8 py-4 border border-blue-900/30 hover:border-blue-700 rounded-none text-xs font-black uppercase tracking-widest text-slate-300 transition-colors shrink-0"
                >
                  Edit Identity
                </button>
                <button 
                  onClick={() => setRegistrationStep('payment')} 
                  className="flex-1 md:flex-none px-12 py-4 bg-[#FF9933] hover:bg-[#E68A2E] rounded-none text-xs font-black uppercase tracking-widest text-white shadow-xl shadow-amber-950/20 transition-all flex items-center justify-center gap-3 group"
                >
                  <span>Authorize & Pay</span>
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (registrationStep === 'payment') {
      if (showUpiGateway) {
        return (
          <div className="animate-in slide-in-from-right duration-500">
            <UniversalPaymentGateway
              amountUsd={getTierPrice()}
              planName={selectedTier || 'foundation'}
              initialGateway={selectedGateway}
              onSuccess={() => {
                setShowUpiGateway(false);
                handleLogin();
              }}
              onCancel={() => setShowUpiGateway(false)}
            />
          </div>
        );
      }

      return (
        <div className="space-y-6 animate-in slide-in-from-right duration-500 max-w-xl mx-auto">
          <div className="bg-emerald-950/40 border border-emerald-900/30 p-5 rounded-none flex items-center justify-between">
             <div className="flex items-center gap-3">
               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
               <div>
                 <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Protocol Sync Selected</p>
                 <p className="text-xs text-white font-bold uppercase mt-0.5">{selectedTier?.toUpperCase()} + {customOverrides.length} OVERRIDES</p>
               </div>
             </div>
             <p className="text-xl font-black text-[#FF9933]">${getTierPrice().toLocaleString()}</p>
          </div>

          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center mt-8">Secure Payment Gateway Options</h4>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
             {[
               { id: 'upi_qr', icon: <div className="text-[#FF9933] font-black text-sm uppercase tracking-tighter">BHIM UPI QR</div>, label: 'UPI / India QR' },
               { id: 'stripe_card', icon: <StripeLogo />, label: 'Stripe API Secure' },
               { id: 'paypal', icon: <PaypalLogo />, label: 'PayPal Checkout' },
               { id: 'rupay', icon: <div className="text-orange-500 font-bold text-xs italic">RuPay Card</div>, label: 'RuPay Sovereign' },
               { id: 'razorpay', icon: <div className="text-blue-400 font-black text-xs italic">Razorpay</div>, label: 'Razorpay UPI/Net' },
               { id: 'paytm', icon: <div className="text-cyan-400 font-black text-xs">Paytm</div>, label: 'PayTM Wallet' },
               { id: 'direct_card', icon: <div className="flex items-center gap-1 text-slate-300 font-bold text-xs"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> Card</div>, label: 'Credit/Debit Card' },
             ].map(gate => (
               <button 
                key={gate.id}
                onClick={() => {
                  setSelectedGateway(gate.id as any);
                  setShowUpiGateway(true);
                }}
                className={`flex flex-col items-center justify-center p-6 bg-slate-950/40 border border-blue-900/20 rounded-none hover:border-[#FF9933] hover:shadow-xl transition-all group`}
               >
                 <div className="mb-2 group-hover:scale-110 transition-transform">
                   {gate.icon}
                 </div>
                 <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest group-hover:text-[#FF9933] transition-colors text-center">{gate.label}</span>
               </button>
             ))}
          </div>

          <div className="flex gap-4 mt-8">
            <button onClick={() => setRegistrationStep('tiers')} className="w-full py-4 border border-blue-900/20 hover:border-blue-700 text-slate-300 rounded-none text-[10px] font-black uppercase tracking-widest transition-colors text-center">Change Custom Permissions</button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {loginMode === 'staff' ? (
          <div className="space-y-3">
            <button 
              type="button"
              onClick={() => handleSocialAuth('Microsoft')}
              className="w-full py-5 bg-[#F8FAFC] border border-slate-200 text-slate-900 font-black uppercase tracking-[0.2em] rounded-none hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-4 group"
            >
              <MicrosoftLogo />
              AD SSO Pipeline
            </button>
            <button
              type="button"
              onClick={() =>
                onLogin(
                  {
                    id: `superadmin-${Date.now()}`,
                    email: SUPER_ADMIN_EMAIL,
                    fullName: 'Admin Ajay',
                    role: 'SUPER_ADMIN',
                  },
                  raciConfig
                )
              }
              className="w-full py-3.5 px-4 bg-slate-900 text-amber-400 border border-amber-500/30 rounded-none hover:bg-slate-800 transition-all shadow-md flex items-center justify-between text-left"
            >
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-amber-400">
                  Super Admin Google Maps Access
                </p>
                <p className="text-xs font-bold text-white mt-0.5">{SUPER_ADMIN_EMAIL}</p>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-none bg-amber-500 text-white">
                Sign In
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { id: 'Google', component: <GoogleLogo /> },
              { id: 'Apple', component: <div className="text-slate-900"><AppleLogo /></div> },
              { id: 'Microsoft', component: <MicrosoftLogo /> }
            ].map((soc) => (
              <button 
                key={soc.id}
                onClick={() => handleSocialAuth(soc.id as any)}
                className="flex flex-col items-center justify-center p-5 bg-[#F8FAFC] border border-slate-200 rounded-none hover:bg-white hover:border-[#FF9933] hover:shadow-lg transition-all group"
              >
                <div className="group-hover:scale-110 transition-transform mb-2">
                  {soc.component}
                </div>
                <span className="text-[8px] font-black uppercase text-slate-500 group-hover:text-[#FF9933] transition-colors">{soc.id}</span>
              </button>
            ))}
          </div>
        )}

        <div className="relative py-4 flex items-center">
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="flex-shrink mx-4 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">
            {loginMode === 'staff' ? 'Admin Gateway' : 'Identity Sync'}
          </span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <input 
            type="email" 
            placeholder="ID Vector / Email" 
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-slate-200 rounded-none px-6 py-4 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-[#FF9933]/20 focus:border-[#FF9933]/50 transition-all outline-none"
          />
          <input 
            type="password" 
            placeholder="Security Token" 
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full bg-[#F8FAFC] border border-slate-200 rounded-none px-6 py-4 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-[#FF9933]/20 focus:border-[#FF9933]/50 transition-all outline-none"
          />
          <button type="submit" className={`w-full py-5 font-black uppercase tracking-[0.3em] rounded-none transition-all shadow-xl group relative overflow-hidden ${loginMode === 'staff' ? 'bg-[#FF9933] text-white hover:bg-[#E68A2E]' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
            <span className="relative z-10">Initiate Neural Sync</span>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          </button>
        </form>

        {loginMode === 'patient' && (
          <div className="pt-6 border-t border-slate-100 mt-6 text-slate-800">
            <p className="text-[10px] font-black uppercase text-[#FF9933] tracking-[0.2em] mb-4 text-center">
              ✦ Quick Subscribe & Bio-Sync Enrollment ✦
            </p>
            <div className="space-y-3">
              {tiers.map(t => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => {
                    handleSelectTier(t.id);
                    setRegistrationStep('payment');
                    setSelectedGateway('upi_qr');
                    setShowUpiGateway(true);
                  }}
                  className="w-full p-4 bg-[#F8FAFC]/50 hover:bg-white border border-slate-100 hover:border-[#FF9933] rounded-none flex justify-between items-center transition-all group text-left shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF9933]"></span>
                      <p className="text-xs font-black text-slate-900 group-hover:text-[#FF9933] transition-colors uppercase">{t.name}</p>
                    </div>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Includes core seafarer medical suit access</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-slate-900 group-hover:text-[#FF9933] transition-colors">{t.price}/mo</p>
                    <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mt-0.5">Subscribe ➔</p>
                  </div>
                </button>
              ))}
            </div>
            
            {/* Quick Badges */}
            <div className="flex justify-center items-center gap-2 mt-4 text-[9px] font-bold text-slate-400 opacity-85 uppercase tracking-wider text-center">
              <span>PayPal</span> • <span>Stripe</span> • <span>RuPay</span> • <span>Razorpay</span> • <span>Paytm</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const isWideStep = registrationStep === 'tiers' || registrationStep === 'payment';

  return (
    <div className="min-h-screen bg-[#020b16] text-white flex flex-col overflow-x-hidden relative font-['Inter']">
      {/* Background Image Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#020b16]">
        <img 
          src={maritimeBg} 
          alt="NEXIS Maritime Seafarer Collage" 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-80 filter contrast-105 brightness-105"
        />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 px-8 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FF9933] rounded-none flex items-center justify-center text-white shadow-lg shadow-[#FF9933]/20">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black tracking-tighter uppercase italic text-white">NEXIS: MarineCare+</h1>
        </div>
        <div className="hidden md:flex gap-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
          <a href="#" className="hover:text-[#FF9933] transition-colors">Intelligence Hub</a>
          <a href="#" className="hover:text-[#FF9933] transition-colors">Biometric Security</a>
          <a href="#" className="hover:text-[#FF9933] transition-colors">Global Network</a>
        </div>
      </nav>

      {/* Hero Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 pt-12 pb-24 max-w-7xl mx-auto text-center w-full">
        <div className="inline-block px-5 py-2 rounded-none bg-slate-950/60 border border-[#FF9933]/30 text-[#FF9933] text-[10px] font-black uppercase tracking-[0.4em] mb-8 shadow-lg backdrop-blur-md">
          Global Maritime Seafarer HealthCare Network
        </div>
        <h2 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] mb-6 text-white">
          THE FUTURE OF <br />
          <span className="text-[#FF9933] italic">PERSONALIZED</span> CARE.
        </h2>
        <p className="text-xs md:text-sm text-blue-300/80 font-bold max-w-xl mb-10 uppercase tracking-[0.25em]">
          Global Maritime Seafarer HealthCare Network
        </p>
        
        {/* Auth Toggle */}
        <div className="flex bg-slate-950/40 p-1.5 rounded-none border border-blue-900/30 backdrop-blur-2xl mb-12 shadow-xl">
          <button 
            onClick={() => { setLoginMode('patient'); setRegistrationStep('login'); }}
            className={`px-10 py-3.5 rounded-none text-xs font-black uppercase tracking-widest transition-all duration-300 ${loginMode === 'patient' && registrationStep === 'login' ? 'bg-white text-slate-900 shadow-md border border-slate-100' : 'text-slate-400 hover:text-white'}`}
          >
            Patient Portal
          </button>
          <button 
            onClick={() => { setLoginMode('staff'); setRegistrationStep('login'); }}
            className={`px-10 py-3.5 rounded-none text-xs font-black uppercase tracking-widest transition-all duration-300 ${loginMode === 'staff' ? 'bg-[#FF9933] text-white shadow-[0_10px_25px_rgba(255,153,51,0.3)]' : 'text-slate-400 hover:text-white'}`}
          >
            Clinical Command
          </button>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Visual Column Left */}
          <div className={`${isWideStep ? 'hidden' : 'hidden lg:flex lg:col-span-4 flex-col gap-6'}`}>
            <div className="group relative flex-1 rounded-none overflow-hidden border border-blue-900/30 shadow-xl transition-all hover:scale-[1.02]">
              <img 
                src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000" 
                alt="AI Diagnostics" 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020b16]/95 via-[#020b16]/30 to-transparent"></div>
              <div className="absolute bottom-8 left-8 text-left">
                <p className="text-[#FF9933] text-[10px] font-black uppercase tracking-widest mb-2">NextGen Diagnostics</p>
                <h4 className="text-xl font-bold text-white leading-tight">AI-Powered <br />Symptom Mapping</h4>
              </div>
            </div>
            <div className="h-48 rounded-none bg-[#FF9933] p-8 text-left relative overflow-hidden group shadow-xl transition-all hover:scale-[1.02]">
               <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/20 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
               <p className="text-white/80 text-[10px] font-black uppercase tracking-widest mb-2">Regional Connectivity</p>
               <h4 className="text-xl font-black text-white italic leading-tight">98.4% Network <br />Uptime Active</h4>
            </div>
          </div>

          {/* Center Form Column */}
          <div className={`${isWideStep ? 'lg:col-span-12 w-full max-w-6xl mx-auto p-12' : 'lg:col-span-4 p-10'} rounded-none border transition-all duration-700 text-left backdrop-blur-3xl shadow-2xl ${loginMode === 'staff' ? 'bg-white/95 border-[#FF9933]/30' : 'bg-white/90 border-[#FF9933]/20'}`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-black uppercase tracking-widest italic text-slate-900">
                {registrationStep === 'payment' ? 'Authorize Sync' : registrationStep === 'tiers' ? 'Configure Tier & RBAC Access' : registrationStep === 'details' ? 'Enroll' : loginMode === 'staff' ? 'IAM Gateway' : 'Sync Bio-ID'}
              </h3>
              {loginMode === 'patient' && registrationStep === 'login' && (
                <button 
                  onClick={() => setRegistrationStep('details')}
                  className="text-[10px] font-black uppercase text-[#FF9933] hover:underline underline-offset-4"
                >
                  New Identity?
                </button>
              )}
            </div>
            <p className="text-xs mb-10 font-medium text-slate-500 leading-relaxed">
              {registrationStep === 'payment' ? 'Complete transaction to activate biometric profile' : registrationStep === 'tiers' ? 'Configure your healthcare subscription plan with custom RACI based RBAC permission overrides' : registrationStep === 'details' ? 'Create your global healthcare biometric profile' : loginMode === 'staff' ? 'Enterprise Secure Access for Clinical Personnel' : 'Access your longitudinal health history instantly'}
            </p>

            {renderContent()}
          </div>

          {/* Visual Column Right */}
          <div className={`${isWideStep ? 'hidden' : 'hidden lg:flex lg:col-span-4 flex-col gap-6'}`}>
            <div className="group relative h-64 rounded-none overflow-hidden border border-blue-900/30 shadow-xl transition-all hover:scale-[1.02]">
              <img 
                src="https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&q=80&w=1000" 
                alt="Medical Tech" 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-slate-950/40"></div>
              <div className="absolute top-8 right-8 text-right">
                <div className="w-12 h-12 bg-[#FF9933]/10 backdrop-blur-xl rounded-none flex items-center justify-center text-[#FF9933] mb-4 ml-auto border border-[#FF9933]/20">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944" /></svg>
                </div>
                <p className="text-white text-xs font-bold uppercase tracking-widest">NIST Compliant</p>
              </div>
            </div>

            <div className="flex-1 group relative rounded-none overflow-hidden border border-blue-900/30 shadow-xl transition-all hover:scale-[1.02]">
              <img 
                src="https://images.unsplash.com/photo-1586773860418-d374a55ae417?auto=format&fit=crop&q=80&w=1000" 
                alt="Health Monitoring" 
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#020b16]/95"></div>
              <div className="absolute bottom-10 left-10 text-left">
                <h4 className="text-2xl font-black text-white tracking-tighter mb-2 italic">BIO-IDENTITY <br />VERIFIED</h4>
                <div className="text-[10px] text-emerald-400 font-black uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                  Real-time Integrity Active
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex items-center gap-12 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
           <div className="flex items-center gap-3"><span className="text-[#FF9933]">0.2ms</span> LATENCY</div>
           <div className="flex items-center gap-3"><span className="text-[#FF9933]">AES-256</span> ENCRYPTION</div>
           <div className="flex items-center gap-3"><span className="text-[#FF9933]">HIPAA</span> CERTIFIED</div>
        </div>
      </main>

      <footer className="relative z-10 py-12 border-t border-slate-800 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">
          © 2026 NEXIS: MarineCare+ • Global Maritime Seafarer HealthCare Network
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
