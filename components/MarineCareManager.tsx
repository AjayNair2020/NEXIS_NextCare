import React, { useState } from 'react';
import { getMarineCareAdvisory } from '../services/gemini';

interface PortStation {
  id: string;
  name: string;
  country: string;
  status: 'optimal' | 'limited' | 'offline';
  capacityUsed: number; // percentage
  staffOnDuty: number;
  contactChannel: string;
}

interface InsuranceCheck {
  id: string;
  provider: string;
  status: 'active' | 'warning' | 'unverified';
  networkReach: string;
  deductible: string;
}

const MarineCareManager: React.FC<{ isDarkMode?: boolean }> = ({ isDarkMode }) => {
  const isDark = isDarkMode;
  const [activeTab, setActiveTab] = useState<'ports' | 'treatments' | 'fatigue' | 'preventive' | 'wellness' | 'emergency'>('ports');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [insuranceId, setInsuranceId] = useState('');
  const [insuranceResult, setInsuranceResult] = useState<InsuranceCheck | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const tabsList = [
    { id: 'ports', label: 'Port Stations', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5' },
    { id: 'treatments', label: 'Sea-Borne Clinical', icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
    { id: 'fatigue', label: 'Fatigue & Sleep', icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.95 17.95l.707-.707M7.05 7.05l.707-.707' },
    { id: 'preventive', label: 'Preventive & Mental', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944' },
    { id: 'wellness', label: 'Galley & Nutrition', icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3' },
    { id: 'emergency', label: 'Medevac Dispatch', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' }
  ];
  
  // Sleep disorder & fatigue tracker state
  const [watchHours, setWatchHours] = useState(12);
  const [sleepHours, setSleepHours] = useState(5.5);
  const [weeksAtSea, setWeeksAtSea] = useState(4);
  const [fatigueIndex, setFatigueIndex] = useState<number | null>(null);
  const [fatigueAlert, setFatigueAlert] = useState('');

  // AI Advice state
  const [aiInquiry, setAiInquiry] = useState('');
  const [aiAdvice, setAiAdvice] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Ports mock data
  const portStations: PortStation[] = [
    { id: '1', name: 'Port of Rotterdam Medical Hub', country: 'Netherlands', status: 'optimal', capacityUsed: 62, staffOnDuty: 8, contactChannel: 'VHF Ch 16 / Med-Rotterdam' },
    { id: '2', name: 'Singapore Keppel Station', country: 'Singapore', status: 'optimal', capacityUsed: 78, staffOnDuty: 14, contactChannel: 'VHF Ch 12 / Med-Singapore' },
    { id: '3', name: 'Houston Barbour Cut Clinic', country: 'United States', status: 'optimal', capacityUsed: 45, staffOnDuty: 6, contactChannel: 'VHF Ch 16 / Med-Houston' },
    { id: '4', name: 'Shanghai Yangshan Port Station', country: 'China', status: 'limited', capacityUsed: 92, staffOnDuty: 18, contactChannel: 'VHF Ch 14 / Med-Shanghai' },
    { id: '5', name: 'Port of Yokohama Marine Care', country: 'Japan', status: 'optimal', capacityUsed: 30, staffOnDuty: 5, contactChannel: 'VHF Ch 16 / Med-Yokohama' },
  ];

  // Common sea-borne health issues mock
  const seaBorneIssues = [
    {
      id: 'decompression',
      name: 'Decompression Sickness (The Bends)',
      type: 'Specialized / Hyperbaric',
      symptoms: 'Joint pain, dizziness, numbness, skin rash after diving operations.',
      protocol: 'Administer 100% oxygen immediately, prepare hyperbaric chamber sync, maintain hydration.'
    },
    {
      id: 'hypothermia',
      name: 'Severe Hypothermia',
      type: 'Common / Environmental',
      symptoms: 'Intense shivering, slurred speech, clumsy hands, low core temperature.',
      protocol: 'Remove wet clothing, wrap in warm dry blankets, apply heat to core, warm sweet fluids if conscious.'
    },
    {
      id: 'marine_stings',
      name: 'Physalia Sting (Portuguese Man o\' War)',
      type: 'Specialized / Marine Sting',
      symptoms: 'Severe localized pain, linear red welts, chest tightness.',
      protocol: 'Rinse with sea water (no fresh water), apply hot water (45°C) or ice packs, monitor breathing.'
    },
    {
      id: 'sea_sickness',
      name: 'Acute Motion Sickness',
      type: 'Common / Vestibular',
      symptoms: 'Nausea, cold sweats, vertigo, extreme lethargy.',
      protocol: 'Position crew at ship midsection/low level, hydrate with electrolyte solution, administer antihistamines.'
    },
    {
      id: 'water_infection',
      name: 'Pseudomonas Otitis (Swimmer\'s Ear)',
      type: 'Common / Water-borne',
      symptoms: 'Ear canal pain, itching, yellow/green discharge.',
      protocol: 'Dry ear thoroughly, apply antiseptic ear drops, keep ear dry from pool/sea water.'
    }
  ];

  // Mental health & psychological state checks
  const [moodScore, setMoodScore] = useState(5);
  const [isolationIndex, setIsolationIndex] = useState(5);
  const [mentalAdvice, setMentalAdvice] = useState('');

  const calculateMentalHealth = () => {
    const total = moodScore + isolationIndex;
    if (total > 15) {
      setMentalAdvice('Critical Stress Risk. NEXIS advises scheduling an immediate confidential satellite mental health consultation.');
    } else if (total > 8) {
      setMentalAdvice('Moderate Isolation Strain. Recommendation: Engage in offshore peer-led groups, structured relaxation exercises, and fresh-water active rest.');
    } else {
      setMentalAdvice('Healthy psychological index. Maintain contact with onshore family and balance watch schedules.');
    }
  };

  // Women's specialized care mock telemedicine cases
  const womenCareServices = [
    { title: 'Confidential Tele-Gynecology', description: '24/7 direct encrypted satellite uplink with specialized women\'s health clinical leads.' },
    { title: 'Offshore Reproductive Health Kits', description: 'Certified shipboard medical chest extensions specialized for menstrual wellness and emergency contraception.' },
    { title: 'Privacy & Sanctity Standard Protocols', description: 'Strict compliance with WHO maritime privacy guidelines for onboard physical screenings.' }
  ];

  // Emergency dispatch state
  const [medevacStatus, setMedevacStatus] = useState<'idle' | 'dispatched' | 'completed'>('idle');
  const [emergencyLog, setEmergencyLog] = useState<string[]>([]);

  const triggerMedevac = () => {
    setMedevacStatus('dispatched');
    const timestamp = new Date().toLocaleTimeString();
    setEmergencyLog([
      `[${timestamp}] CRITICAL: Medevac Distress Beacon Initiated.`,
      `[${timestamp}] MarineCARE Sat-Comms established with nearest helicopter hub.`,
      `[${timestamp}] Syncing patient telemetry & vessel coordinate vectors.`,
      `[${timestamp}] Rescue vessel 'SAR-Echo 1' dispatched from nearest Port.`
    ]);
  };

  const handleVerifyInsurance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!insuranceId) return;
    setIsVerifying(true);
    setInsuranceResult(null);

    setTimeout(() => {
      const providers = ['Lloyds Maritime Health', 'Allianz Global Crew', 'Bupa Global Sea-shield', 'Cigna Maritime Elite'];
      const statuses: ('active' | 'warning' | 'unverified')[] = ['active', 'warning'];
      const chosenProvider = providers[Math.floor(Math.random() * providers.length)];
      const chosenStatus = statuses[Math.floor(Math.random() * statuses.length)];

      setInsuranceResult({
        id: insuranceId.toUpperCase(),
        provider: chosenProvider,
        status: chosenStatus,
        networkReach: '180+ Sovereign Ports & Global Deep-Sea Medevac',
        deductible: chosenStatus === 'active' ? '$0 Co-pay' : '$250 Standard'
      });
      setIsVerifying(false);
    }, 1500);
  };

  const calculateFatigue = () => {
    // Standard Fatigue Risk Index formula (simplified approximation)
    const risk = (watchHours * 1.5) + (weeksAtSea * 0.8) - (sleepHours * 2.2);
    setFatigueIndex(Math.max(0, Math.min(100, Math.round(risk * 4))));

    if (risk * 4 > 70) {
      setFatigueAlert('CRITICAL FATIGUE WARNING: Circadian disruption detected. High risk of micro-sleeps. Inform Chief Officer to adjust watch schedules immediately.');
    } else if (risk * 4 > 40) {
      setFatigueAlert('MODERATE FATIGUE: Moderate vigilance degradation. Recommend strategic caffeine use, 20-min power naps, and sleep environment optimization.');
    } else {
      setFatigueAlert('Vigilance levels are optimal. Circadian clock is synced.');
    }
  };

  const fetchAiAdvice = async (topic: string) => {
    setIsAiLoading(true);
    setAiAdvice('');
    const details = {
      watchHours,
      sleepHours,
      weeksAtSea,
      activeTab
    };
    const res = await getMarineCareAdvisory(topic, details);
    setAiAdvice(res);
    setIsAiLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': case 'active': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'limited': case 'warning': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'offline': case 'unverified': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 relative">
      {/* Header Banner */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
        <div>
          <h2 className={`text-3xl font-black tracking-tight uppercase italic flex items-center gap-3 transition-colors ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8a3 3 0 100-6 3 3 0 000 6zm0 0v10m-6-6a6 6 0 0012 0m-9 10h6" />
            </svg>
            MarineCARE Operations
          </h2>
          <p className={`${isDark ? 'text-blue-200/60' : 'text-slate-500'} font-medium`}>Sovereign maritime health ecosystem for deep-sea crews, harbor stations, and emergency port coordination.</p>
        </div>

        {/* Tab Navigation (Vertical Pulldown Menu) */}
        <div className="relative shrink-0 z-30">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`flex items-center justify-between gap-4 px-5 py-3.5 rounded-2xl shadow-xl min-w-[260px] text-xs font-black uppercase tracking-widest transition-all focus:outline-none border ${isDark ? 'bg-[#1b263b] border-blue-800 text-blue-50 hover:bg-[#23324a]' : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-100'}`}
          >
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={
                  tabsList.find(t => t.id === activeTab)?.icon
                } />
              </svg>
              <span>{tabsList.find(t => t.id === activeTab)?.label}</span>
            </div>
            <svg 
              className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isDropdownOpen && (
            <>
              {/* Overlay to close the dropdown when clicking outside */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2.5 w-full min-w-[260px] bg-white border border-slate-100 rounded-2xl shadow-2xl z-20 p-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                {tabsList.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      setAiAdvice('');
                      setAiInquiry('');
                      setIsDropdownOpen(false);
                    }}
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left text-[10px] font-black uppercase tracking-widest transition-all ${
                      activeTab === tab.id 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-blue-600'
                    }`}
                  >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                    </svg>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Content Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
        
        {/* LEFT COLUMN: Main Feature Panel */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* TAB 1: Port Stations */}
          {activeTab === 'ports' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Global Port Medical Hubs</h3>
                <p className="text-slate-500 text-xs mt-1">Real-time telemetry and capacity sync across strategic sovereign cargo and passenger ports.</p>
              </div>

              <div className="space-y-4">
                {portStations.map(port => (
                  <div key={port.id} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-blue-100 hover:bg-blue-50/10">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-800 text-sm">{port.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase border ${getStatusColor(port.status)}`}>
                          {port.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 font-medium mt-1">Sovereign territory: {port.country} • Contact: <span className="font-mono text-blue-600">{port.contactChannel}</span></p>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-[9px] text-slate-400 font-bold uppercase">Staffing On-Duty</p>
                        <p className="text-xs font-black text-slate-700">{port.staffOnDuty} Specialists</p>
                      </div>
                      
                      <div className="w-24">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">Capacity</span>
                          <span className="text-[9px] font-black text-slate-700">{port.capacityUsed}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${port.capacityUsed > 80 ? 'bg-rose-500' : port.capacityUsed > 60 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${port.capacityUsed}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Sea-Borne Clinical Treatment */}
          {activeTab === 'treatments' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Sea-Borne Specialized Treatment Protocols</h3>
                <p className="text-slate-500 text-xs mt-1">First-line response guides for common and specialized deep-sea emergencies, diving operations, and sting vectors.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {seaBorneIssues.map(issue => (
                  <div key={issue.id} className="p-5 border border-slate-100 rounded-3xl bg-slate-50 hover:border-blue-200 transition-all space-y-3 relative group">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-black uppercase text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">{issue.type}</span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm">{issue.name}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium"><strong>Symptoms:</strong> {issue.symptoms}</p>
                    <div className="pt-2 border-t border-slate-200/50">
                      <p className="text-xs text-slate-600 leading-relaxed italic"><strong>First-Line Protocol:</strong> {issue.protocol}</p>
                    </div>
                    <button 
                      onClick={() => {
                        setAiInquiry(`Suggest detailed treatment and follow-up plan for: ${issue.name}. Symptoms present: ${issue.symptoms}`);
                        fetchAiAdvice(`Onboard clinical guide for ${issue.name}. Symptoms: ${issue.symptoms}. Protocol constraints: No major hospital within 48 hours.`);
                      }}
                      className="w-full py-2 bg-blue-600/5 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest mt-2 transition-all"
                    >
                      Analyze with AI Specialist
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Fatigue & Sleep Tracker */}
          {activeTab === 'fatigue' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Circadian watch fatigue index</h3>
                <p className="text-slate-500 text-xs mt-1">Evaluate the fatigue levels of watch-standers and crew members based on shifts, hours, and weeks at sea.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Watch Hours / Day</label>
                  <input 
                    type="range" min="4" max="18" step="1" 
                    value={watchHours} onChange={(e) => setWatchHours(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>4 hrs</span>
                    <span className="text-blue-600">{watchHours} hrs</span>
                    <span>18 hrs</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Sleep / 24-hr period</label>
                  <input 
                    type="range" min="3" max="10" step="0.5" 
                    value={sleepHours} onChange={(e) => setSleepHours(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>3 hrs</span>
                    <span className="text-blue-600">{sleepHours} hrs</span>
                    <span>10 hrs</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Continuous Weeks at Sea</label>
                  <input 
                    type="range" min="1" max="24" step="1" 
                    value={weeksAtSea} onChange={(e) => setWeeksAtSea(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>1 week</span>
                    <span className="text-blue-600">{weeksAtSea} weeks</span>
                    <span>24 weeks</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-6 items-center">
                <button 
                  onClick={calculateFatigue}
                  className="px-8 py-4 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/10"
                >
                  Run Circadian Analysis
                </button>

                {fatigueIndex !== null && (
                  <div className="flex-1 flex items-center gap-6 p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
                    <div className="text-center shrink-0">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Fatigue score</p>
                      <span className={`text-2xl font-black ${fatigueIndex > 65 ? 'text-rose-500' : fatigueIndex > 40 ? 'text-amber-500' : 'text-emerald-500'}`}>
                        {fatigueIndex} / 100
                      </span>
                    </div>
                    <div className="h-10 w-[1px] bg-slate-200"></div>
                    <p className="text-xs font-semibold text-slate-600 leading-relaxed">{fatigueAlert}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: Preventive & Mental Care */}
          {activeTab === 'preventive' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              
              {/* Mental Isolation Strain Evaluator */}
              <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Psychological isolation & strain tracker</h3>
                  <p className="text-slate-500 text-xs mt-1">Deep-sea environments can induce extreme psychological isolation. Use our interactive metric check-in to generate shipboard coping plans.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-3xl">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Self-Reported Mood / Well-being</label>
                    <input 
                      type="range" min="1" max="10" 
                      value={moodScore} onChange={(e) => setMoodScore(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-slate-500">
                      <span>1 (Severe Isolation Strain)</span>
                      <span>10 (Optimal Resilience)</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Continuous Off-duty Isolation Scale</label>
                    <input 
                      type="range" min="1" max="10" 
                      value={isolationIndex} onChange={(e) => setIsolationIndex(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-slate-500">
                      <span>1 (Frequent Social Connection)</span>
                      <span>10 (Zero Interaction)</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-6 items-center">
                  <button 
                    onClick={calculateMentalHealth}
                    className="px-8 py-4 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg"
                  >
                    Evaluate Coping Strategy
                  </button>

                  {mentalAdvice && (
                    <div className="flex-1 p-5 bg-blue-50 border border-blue-100 rounded-2xl text-xs font-bold text-blue-800 leading-relaxed">
                      {mentalAdvice}
                    </div>
                  )}
                </div>
              </div>

              {/* Women's Specialized Care */}
              <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                    Women specialized care services at sea
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">Privacy-first reproductive, general health support, and specialized clinical protocols designed for female maritime crew members.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {womenCareServices.map((service, index) => (
                    <div key={index} className="p-5 border border-slate-100 bg-slate-50 rounded-2xl space-y-2 hover:border-rose-100 hover:bg-rose-50/10 transition-colors">
                      <span className="text-[8px] font-black text-rose-500 uppercase tracking-wider">Protocol {index + 1}</span>
                      <h4 className="font-bold text-slate-800 text-xs">{service.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{service.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Galley & Nutrition */}
          {activeTab === 'wellness' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Fresh water & galley nutrition planner</h3>
                  <p className="text-slate-500 text-xs mt-1">Log water purity indices and balance dietary requirements to prevent scurvy and combat physical fatigue at sea.</p>
                </div>
                <button 
                  onClick={() => fetchAiAdvice('Fresh water maintenance and crew sodium/electrolyte optimization during long tropical transits.')}
                  className="px-6 py-2.5 border border-blue-100 text-blue-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-blue-50 transition-colors shrink-0"
                >
                  Generate Diet Blueprint (AI)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Water Purity Log */}
                <div className="p-6 border border-slate-100 bg-slate-50 rounded-3xl space-y-4">
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    Water Purity Vector
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Total Dissolved Solids (TDS)</span>
                      <span className="font-bold text-emerald-600">120 ppm (Safe)</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>pH Level</span>
                      <span className="font-bold text-emerald-600">7.2 (Neutral)</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Chlorine Residual</span>
                      <span className="font-bold text-emerald-600">0.4 mg/L (Optimal)</span>
                    </div>
                  </div>
                  <div className="text-[9px] font-black text-emerald-600 bg-emerald-50 py-1.5 px-3 rounded-xl uppercase tracking-widest text-center">
                    Tank Integrity Synchronized
                  </div>
                </div>

                {/* Scurvy / Deficiency prevention */}
                <div className="p-6 border border-slate-100 bg-slate-50 rounded-3xl space-y-4">
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    Micro-nutrient Balance
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Vitamin C Reserves</span>
                      <span className="font-bold text-emerald-600">High (Fresh Lemon Sync)</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Vitamin D Provision</span>
                      <span className="font-bold text-emerald-600">Adequate (Deck Exposure)</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Electrolyte Stock</span>
                      <span className="font-bold text-amber-600">Re-order required</span>
                    </div>
                  </div>
                  <div className="text-[9px] font-black text-amber-600 bg-amber-50 py-1.5 px-3 rounded-xl uppercase tracking-widest text-center">
                    Nutrition Checklist Updated
                  </div>
                </div>

                {/* Fresh food life estimate */}
                <div className="p-6 border border-slate-100 bg-slate-50 rounded-3xl space-y-4">
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                    Cold storage telemetry
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Reefer Temp</span>
                      <span className="font-bold text-emerald-600">-18.2 °C (Optimal)</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Leafy Greens Estimate</span>
                      <span className="font-bold text-amber-600">4 Days Remaining</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 font-semibold">
                      <span>Root Vegetables</span>
                      <span className="font-bold text-emerald-600">14 Days Remaining</span>
                    </div>
                  </div>
                  <div className="text-[9px] font-black text-rose-600 bg-rose-50 py-1.5 px-3 rounded-xl uppercase tracking-widest text-center">
                    Defrost cycle check needed in 2d
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 6: Emergency Medevac Dispatch */}
          {activeTab === 'emergency' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-4 p-5 bg-rose-50 border border-rose-100 rounded-3xl">
                <div className="w-12 h-12 rounded-2xl bg-rose-600 flex items-center justify-center text-white animate-pulse shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-black text-rose-800 text-sm uppercase tracking-wider">CRITICAL INGRESS: Deep Sea Medevac Coordination</h3>
                  <p className="text-rose-600 text-xs mt-1">Satellite coordinate syncing for helicopter and fast-rescue craft dispatch at major ocean basins.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Dispatch Trigger Panel */}
                <div className="p-8 border border-rose-100 bg-rose-50/10 rounded-[2rem] space-y-6 text-center">
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                    Activating the MarineCARE Rescue Beacon triggers real-time telemetry streaming to international rescue coordinates, syncing with sovereign coast guards.
                  </p>
                  
                  {medevacStatus === 'idle' ? (
                    <button 
                      onClick={triggerMedevac}
                      className="w-full py-5 bg-rose-600 text-white rounded-3xl font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-rose-500/20 hover:bg-rose-700 transition-all active:scale-95"
                    >
                      Trigger Medevac Rescue Beacon
                    </button>
                  ) : (
                    <div className="py-4 bg-emerald-500 text-white rounded-3xl font-black uppercase tracking-[0.2em] text-xs shadow-xl">
                      Rescue Mission Active
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-slate-500">
                    <span>Sat-Com Link: ESTABLISHED</span>
                    <span>Coast Guard Hub: ACTIVE</span>
                  </div>
                </div>

                {/* Telemetry Stream Log */}
                <div className="p-6 bg-slate-900 rounded-[2rem] shadow-inner text-emerald-400 font-mono text-xs flex flex-col justify-between h-[250px]">
                  <div className="space-y-2 overflow-y-auto custom-scrollbar flex-1 pr-2">
                    <p className="text-slate-500 font-bold uppercase tracking-wider">// TELEMETRY DISTRESS FEED</p>
                    {medevacStatus === 'idle' ? (
                      <p className="text-slate-400 italic">No active distress beacons. Satellites in listening mode.</p>
                    ) : (
                      emergencyLog.map((log, i) => <p key={i} className="animate-in fade-in duration-300">{log}</p>)
                    )}
                  </div>
                  {medevacStatus !== 'idle' && (
                    <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[10px] text-emerald-500 font-bold uppercase tracking-widest animate-pulse">
                      <span>Beacon Coordinates: 12.342 N / 112.981 E</span>
                      <span>Signal: STRONG</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Interactive Insurance & AI Advisory Sidebars */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Insurance Verification Tool */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-xl space-y-6">
            <div>
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1 italic">Credential Check</h4>
              <h3 className="text-lg font-bold text-slate-800">Global Insurance Verification</h3>
              <p className="text-xs text-slate-400 font-medium">Verify crew eligibility and global insurance coverage across international waters.</p>
            </div>

            <form onSubmit={handleVerifyInsurance} className="space-y-4">
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase">Seafarer Maritime ID / Policy</label>
                <input 
                  type="text" 
                  value={insuranceId}
                  onChange={(e) => setInsuranceId(e.target.value)}
                  placeholder="e.g. S-992-MAR"
                  className="w-full p-4 mt-2 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-semibold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button 
                type="submit" 
                disabled={isVerifying}
                className="w-full py-4 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-colors"
              >
                {isVerifying ? 'Validating Policy...' : 'Verify Global Network'}
              </button>
            </form>

            {insuranceResult && (
              <div className="p-6 border border-slate-100 bg-slate-50 rounded-3xl animate-in fade-in duration-300 space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Provider</span>
                  <span className="text-xs font-bold text-slate-800">{insuranceResult.provider}</span>
                </div>
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Status</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${getStatusColor(insuranceResult.status)}`}>
                    {insuranceResult.status}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Coverage Network</span>
                  <span className="text-[10px] font-bold text-slate-700 text-right max-w-[150px] leading-tight block">{insuranceResult.networkReach}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Deductible Network</span>
                  <span className="text-xs font-bold text-emerald-600">{insuranceResult.deductible}</span>
                </div>
              </div>
            )}
          </div>

          {/* AI Clinical Maritime advisor */}
          <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group space-y-6">
            <div className="absolute -right-8 -top-8 w-24 h-24 bg-blue-500/10 rounded-full group-hover:scale-150 transition-transform"></div>
            
            <div>
              <h4 className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1 italic">NEXIS Satellite AI</h4>
              <h3 className="text-lg font-bold text-blue-100">MarineCARE Clinical Advisor</h3>
              <p className="text-xs text-blue-300/60 leading-relaxed font-medium">Sat-Com grounded diagnostic guidance for offshore crew issues, fatigue countermeasures, and water safety.</p>
            </div>

            <div className="space-y-4 relative z-10">
              <textarea 
                value={aiInquiry}
                onChange={(e) => setAiInquiry(e.target.value)}
                placeholder="Ask about decompression treatment, tropical heat stroke, galley sodium balance, isolation coping strategies..."
                className="w-full h-24 p-4 bg-[#0d1626] border border-white/5 rounded-2xl text-xs font-medium text-slate-100 placeholder:text-blue-200/20 focus:outline-none focus:border-amber-500 resize-none"
              />

              <button 
                onClick={() => fetchAiAdvice(aiInquiry)}
                disabled={isAiLoading || !aiInquiry}
                className="w-full py-4 bg-amber-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-amber-500/10 hover:bg-amber-600 disabled:bg-white/5 disabled:text-slate-500 transition-colors"
              >
                {isAiLoading ? 'Analyzing Satellite Telemetry...' : 'Query Marine AI Link'}
              </button>
            </div>

            {aiAdvice && (
              <div className="p-6 bg-[#0a1221] border border-white/5 rounded-3xl animate-in zoom-in-95 duration-300 text-xs leading-relaxed text-blue-100 font-medium italic relative z-10">
                "{aiAdvice}"
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

export default MarineCareManager;
