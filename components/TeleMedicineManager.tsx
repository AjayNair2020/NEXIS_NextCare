import React, { useState, useEffect } from 'react';
import { 
  Activity, Heart, Thermometer, Droplet, Clock, User, Plus, Search, 
  FileText, CheckCircle, TrendingUp, UserCheck, MapPin, PhoneCall, 
  Video, Smartphone, AlertCircle, Calendar, ShieldAlert, Check, RefreshCw, FileSpreadsheet
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip 
} from 'recharts';
import { getTelemedicineAssessment } from '../services/gemini';

interface TelePatient {
  id: string;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Non-binary';
  role: string;
  vessel: string;
  imoNumber: string;
  coordinates: string;
  signalStrength: 'Excellent' | 'Good' | 'Weak';
  wearableBattery: number;
  lastSync: string;
  triageStatus: 'Critical' | 'Urgent' | 'Stable';
  activeComplaint: string;
  complaintDetails: string;
  symptomOnset: string;
  painLevel: number; // 1-10
  vitals: {
    heartRate: number;
    bloodPressure: string;
    oxygenSat: number;
    temp: number; // Celsius
    hydration: number; // %
  };
  history: string[];
  allergies: string[];
  medications: string[];
  pastIncidents: {
    date: string;
    type: string;
    description: string;
    outcome: string;
  }[];
  fatigueIndex: number; // %
}

const INITIAL_PATIENTS: TelePatient[] = [
  {
    id: 'tp-1',
    fullName: 'Alex Thompson',
    age: 42,
    gender: 'Male',
    role: 'Chief Engineer',
    vessel: 'NEXIS Voyager',
    imoNumber: 'IMO 9876543',
    coordinates: '14.5995° N, 120.9842° E (South China Sea)',
    signalStrength: 'Excellent',
    wearableBattery: 88,
    lastSync: '4 mins ago',
    triageStatus: 'Urgent',
    activeComplaint: 'Acute Abdominal Pain',
    complaintDetails: 'Sharp, localized pain in the right lower quadrant of the abdomen, accompanied by mild nausea and low-grade fever.',
    symptomOnset: '14 hours ago',
    painLevel: 8,
    vitals: {
      heartRate: 94,
      bloodPressure: '135/88',
      oxygenSat: 98,
      temp: 38.2,
      hydration: 68
    },
    history: ['Mild Hypertension', 'Incipient Gastroesophageal Reflux'],
    allergies: ['Penicillin', 'Sulfonamides'],
    medications: ['Lisinopril 10mg QD', 'Omeprazole 20mg PRN'],
    pastIncidents: [
      { date: '2025-08-12', type: 'Heat Exhaustion', description: 'Dehydration and cramps during engine compartment overhaul.', outcome: 'Resolved with IV saline fluids & 24hr watch stand relief.' },
      { date: '2026-02-14', type: 'Lumber Strain', description: 'Lower back muscle spasm from lifting heavy compressor valve.', outcome: 'Managed with physiotherapy and non-steroidal anti-inflammatories.' }
    ],
    fatigueIndex: 74
  },
  {
    id: 'tp-2',
    fullName: 'Li Wei',
    age: 29,
    gender: 'Male',
    role: 'Second Officer',
    vessel: 'Blue Horizon',
    imoNumber: 'IMO 9123456',
    coordinates: '35.6762° N, 139.6503° E (Pacific Ocean)',
    signalStrength: 'Good',
    wearableBattery: 92,
    lastSync: '12 mins ago',
    triageStatus: 'Critical',
    activeComplaint: 'Hypertensive Crisis & Migraine',
    complaintDetails: 'Severe, throbbing temporal headache, accompanied by blurred vision and episodic dizziness after standing an 8-hour navigation watch.',
    symptomOnset: '3 hours ago',
    painLevel: 9,
    vitals: {
      heartRate: 88,
      bloodPressure: '172/104',
      oxygenSat: 97,
      temp: 36.8,
      hydration: 52
    },
    history: ['Essential Hypertension (Borderline)', 'Frequent tension headaches'],
    allergies: ['None declared'],
    medications: ['None active'],
    pastIncidents: [
      { date: '2025-11-03', type: 'Severe Dehydration', description: 'Fatigue and lightheadedness in high ambient temperature on deck.', outcome: 'Treated with electrolyte recovery protocol.' }
    ],
    fatigueIndex: 82
  },
  {
    id: 'tp-3',
    fullName: 'Sarah Jenkins',
    age: 24,
    gender: 'Female',
    role: 'Deck Cadet',
    vessel: 'Ocean Star',
    imoNumber: 'IMO 9345678',
    coordinates: '1.3521° N, 103.8198° E (Malacca Strait)',
    signalStrength: 'Good',
    wearableBattery: 79,
    lastSync: '1 min ago',
    triageStatus: 'Stable',
    activeComplaint: 'Forearm Laceration',
    complaintDetails: 'Deep linear laceration on the left posterior forearm from a snapping wire rope. Moderate bleeding is controlled under a sterile compress.',
    symptomOnset: '45 mins ago',
    painLevel: 6,
    vitals: {
      heartRate: 104,
      bloodPressure: '122/76',
      oxygenSat: 99,
      temp: 36.6,
      hydration: 80
    },
    history: ['Up-to-date Tetanus Vaccine (Aug 2025)', 'No chronic illnesses'],
    allergies: ['Shellfish', 'Adhesive Tape'],
    medications: ['None active'],
    pastIncidents: [],
    fatigueIndex: 45
  },
  {
    id: 'tp-4',
    fullName: 'Marcus Vance',
    age: 51,
    gender: 'Male',
    role: 'Chief Cook',
    vessel: 'NEXIS Voyager',
    imoNumber: 'IMO 9876543',
    coordinates: '14.5995° N, 120.9842° E (South China Sea)',
    signalStrength: 'Excellent',
    wearableBattery: 64,
    lastSync: '1 hour ago',
    triageStatus: 'Stable',
    activeComplaint: 'COPD Flareup & Productive Cough',
    complaintDetails: 'Chronic productive cough with yellow sputum, chest tightness, and moderate dyspnea upon light exertion. Patient is a 25-pack-year smoker.',
    symptomOnset: '3 days ago',
    painLevel: 4,
    vitals: {
      heartRate: 85,
      bloodPressure: '144/88',
      oxygenSat: 92,
      temp: 37.6,
      hydration: 72
    },
    history: ['Mild Chronic Obstructive Pulmonary Disease (COPD)', 'Seasonal allergies'],
    allergies: ['NSAIDs (Aspirin/Ibuprofen)'],
    medications: ['Albuterol Inhaler (PRN)', 'Fluticasone nasal spray QD'],
    pastIncidents: [
      { date: '2024-12-15', type: 'Acute Bronchitis', description: 'Productive cough and fever during sub-zero crossing.', outcome: 'Treated with 7-day course of azithromycin and absolute rest.' }
    ],
    fatigueIndex: 61
  }
];

const TeleMedicineManager: React.FC = () => {
  const [patients, setPatients] = useState<TelePatient[]>(INITIAL_PATIENTS);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('tp-1');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom interactive diagnostics state
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [hasRunAnalysis, setHasRunAnalysis] = useState<{ [key: string]: boolean }>({});
  
  // Virtual clinical uplink simulator state
  const [isUplinkActive, setIsUplinkActive] = useState(false);
  const [uplinkSeconds, setUplinkSeconds] = useState(0);
  const [uplinkSimulatedHr, setUplinkSimulatedHr] = useState(90);
  
  // New patient clinical form modal / drawer state
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form input states
  const [formName, setFormName] = useState('');
  const [formAge, setFormAge] = useState(30);
  const [formGender, setFormGender] = useState<'Male' | 'Female' | 'Non-binary'>('Male');
  const [formRole, setFormRole] = useState('Deck Cadet');
  const [formVessel, setFormVessel] = useState('NEXIS Voyager');
  const [formComplaint, setFormComplaint] = useState('');
  const [formDetails, setFormDetails] = useState('');
  const [formOnset, setFormOnset] = useState('2 hours ago');
  const [formPain, setFormPain] = useState(5);
  const [formHR, setFormHR] = useState(80);
  const [formBP, setFormBP] = useState('120/80');
  const [formO2, setFormO2] = useState(98);
  const [formTemp, setFormTemp] = useState(37.0);
  const [formHydration, setFormHydration] = useState(80);
  const [formHistory, setFormHistory] = useState('');
  const [formAllergies, setFormAllergies] = useState('');
  
  // Clinical prescription dispatch state
  const [prescribedMed, setPrescribedMed] = useState('');
  const [prescriptionNote, setPrescriptionNote] = useState('');
  const [dispensedLog, setDispensedLog] = useState<{ id: string; name: string; med: string; note: string; date: string }[]>([]);

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  // Simulated live vital fluctuation on active patient
  useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prev => 
        prev.map(p => {
          if (p.id === selectedPatientId) {
            const hrChange = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
            const o2Change = Math.random() > 0.85 ? (Math.floor(Math.random() * 3) - 1) : 0;
            return {
              ...p,
              vitals: {
                ...p.vitals,
                heartRate: Math.max(60, Math.min(160, p.vitals.heartRate + hrChange)),
                oxygenSat: Math.max(88, Math.min(100, p.vitals.oxygenSat + o2Change))
              }
            };
          }
          return p;
        })
      );
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedPatientId]);

  // Video Uplink call timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isUplinkActive) {
      timer = setInterval(() => {
        setUplinkSeconds(prev => prev + 1);
        // Vary simulated telemetry inside video stream
        setUplinkSimulatedHr(prev => {
          const drift = Math.floor(Math.random() * 5) - 2;
          return Math.max(65, Math.min(130, selectedPatient.vitals.heartRate + drift));
        });
      }, 1000);
    } else {
      setUplinkSeconds(0);
    }
    return () => clearInterval(timer);
  }, [isUplinkActive, selectedPatient]);

  const handleRunAnalysis = async () => {
    setIsAiLoading(true);
    setAiAnalysis('');
    
    const vitalsFormatted = {
      heartRate: selectedPatient.vitals.heartRate,
      bloodPressure: selectedPatient.vitals.bloodPressure,
      oxygenSat: selectedPatient.vitals.oxygenSat,
      temp: selectedPatient.vitals.temp,
      hydration: selectedPatient.vitals.hydration
    };
    
    const report = await getTelemedicineAssessment(
      selectedPatient.activeComplaint,
      vitalsFormatted,
      selectedPatient.history.join(', ') + ' | Allergies: ' + selectedPatient.allergies.join(', ')
    );
    
    setAiAnalysis(report);
    setHasRunAnalysis(prev => ({ ...prev, [selectedPatient.id]: true }));
    setIsAiLoading(false);
  };

  const handleDispenseMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prescribedMed) return;
    
    const newLog = {
      id: `dl-${Date.now()}`,
      name: selectedPatient.fullName,
      med: prescribedMed,
      note: prescriptionNote || 'Take as directed by clinical lead.',
      date: new Date().toLocaleTimeString() + ' Today'
    };

    setDispensedLog(prev => [newLog, ...prev]);
    setPrescribedMed('');
    setPrescriptionNote('');
  };

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formComplaint) return;

    const newPatient: TelePatient = {
      id: `tp-${Date.now()}`,
      fullName: formName,
      age: formAge,
      gender: formGender,
      role: formRole,
      vessel: formVessel,
      imoNumber: 'IMO 9822311',
      coordinates: '22.3193° N, 114.1694° E (Hong Kong Anchorage)',
      signalStrength: 'Excellent',
      wearableBattery: 100,
      lastSync: 'Just now',
      triageStatus: formPain >= 8 ? 'Critical' : (formPain >= 5 ? 'Urgent' : 'Stable'),
      activeComplaint: formComplaint,
      complaintDetails: formDetails || 'Self-reported complaint from mobile portal.',
      symptomOnset: formOnset,
      painLevel: formPain,
      vitals: {
        heartRate: Number(formHR),
        bloodPressure: formBP,
        oxygenSat: Number(formO2),
        temp: Number(formTemp),
        hydration: Number(formHydration)
      },
      history: formHistory ? formHistory.split(',').map(s => s.trim()) : ['No historical declarations'],
      allergies: formAllergies ? formAllergies.split(',').map(s => s.trim()) : ['No known drug allergies'],
      medications: [],
      pastIncidents: [],
      fatigueIndex: Math.floor(Math.random() * 40) + 30
    };

    setPatients(prev => [newPatient, ...prev]);
    setSelectedPatientId(newPatient.id);
    setShowAddForm(false);
    
    // Clear form
    setFormName('');
    setFormComplaint('');
    setFormDetails('');
  };

  // Generate 24 hour vitals points mock for chart
  const generateVitalsChartData = (baseVal: number, variance: number, metric: string) => {
    const times = ['08:00', '12:00', '16:00', '20:00', '00:00', '04:00', 'Live'];
    return times.map((t, idx) => {
      let offset = Math.sin(idx * 1.5) * variance;
      // Drift the last point close to active wearable value
      const val = Math.round(idx === times.length - 1 ? baseVal : (baseVal + offset));
      return { time: t, [metric]: val };
    });
  };

  const hrChartData = generateVitalsChartData(selectedPatient.vitals.heartRate, 12, 'Heart Rate');
  const bpSysChartData = generateVitalsChartData(parseInt(selectedPatient.vitals.bloodPressure.split('/')[0]) || 120, 15, 'Systolic BP');
  const tempChartData = generateVitalsChartData(selectedPatient.vitals.temp, 0.6, 'Temperature');

  const filteredPatients = patients.filter(p => 
    p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.activeComplaint.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatUplinkTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-[#1e293b] to-slate-900 rounded-none p-8 border border-blue-800/40 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial-gradient from-amber-500/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-none bg-blue-500/20 text-blue-300 text-[10px] font-black uppercase tracking-widest border border-blue-500/30">
                ✦ Satellite TeleMedicine Core ✦
              </span>
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tight italic">
              Sea-Link Clinical Command
            </h2>
            <p className="text-slate-400 text-xs mt-2 max-w-xl">
              Synchronizing mobile app biometrics, wearable device sensor logs, and real-time clinical diagnostics with offshore fleet seafarers.
            </p>
          </div>
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-600 active:scale-95 transition-all text-white font-black uppercase text-xs tracking-widest rounded-none shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            New Mobile Incident Intake
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Seafarer Queue */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-amber-500" />
              Active Synced Seafarers
            </h3>
            
            {/* Search */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search crew or complaints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
            </div>

            {/* List */}
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto custom-scrollbar pr-1">
              {filteredPatients.map(p => {
                const isSelected = p.id === selectedPatientId;
                const triageColors = {
                  Critical: 'bg-rose-500 text-white shadow-rose-500/10 border-rose-400/20',
                  Urgent: 'bg-amber-500 text-white shadow-amber-500/10 border-amber-400/20',
                  Stable: 'bg-emerald-500 text-white shadow-emerald-500/10 border-emerald-400/20'
                };
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPatientId(p.id);
                      setAiAnalysis('');
                    }}
                    className={`w-full p-4 rounded-none border text-left transition-all duration-300 relative group flex justify-between items-start ${
                      isSelected 
                        ? 'bg-amber-500/10 border-amber-500 shadow-md ring-1 ring-amber-500/20' 
                        : 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-100 dark:border-blue-900/10 hover:border-amber-500/50 hover:bg-white dark:hover:bg-[#1a263e]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className={`text-xs font-black uppercase truncate ${isSelected ? 'text-amber-500' : 'text-slate-900 dark:text-blue-50'}`}>
                          {p.fullName}
                        </p>
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-none border ${triageColors[p.triageStatus]}`}>
                          {p.triageStatus}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase truncate">{p.role} • {p.vessel}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 italic truncate mt-1">“{p.activeComplaint}”</p>
                      <div className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-wider text-slate-400 mt-2">
                        <Activity className="w-2.5 h-2.5 text-rose-500 animate-pulse shrink-0" />
                        <span>Wearable Live: {p.vitals.heartRate} bpm</span>
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredPatients.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-xs">No synced patients found.</div>
              )}
            </div>
          </div>

          {/* Quick Dispense Inventory Log */}
          <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              Onboard Rx Log (24h)
            </h3>
            <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
              {dispensedLog.map(log => (
                <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-none border border-slate-100 dark:border-blue-900/10 text-[10px]">
                  <div className="flex justify-between font-black uppercase text-slate-700 dark:text-blue-200">
                    <span>{log.name}</span>
                    <span className="text-slate-400 font-semibold">{log.date}</span>
                  </div>
                  <p className="text-[#FF9933] font-bold mt-1 uppercase text-[9px]">Dispensed: {log.med}</p>
                  <p className="text-slate-400 italic mt-0.5">Note: {log.note}</p>
                </div>
              ))}
              {dispensedLog.length === 0 && (
                <div className="text-center py-6 text-slate-400 italic text-[10px]">
                  No medications dispatched in last 24 hours. Use the prescription portal on the right to dispatch medical chest items.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Clinical Consultation Workspace */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Section 1: Mobile Profile & Real-Time Bio-Sync Vitals */}
          <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-blue-900/20 pb-4 gap-4">
              
              {/* Profile Block */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-none bg-slate-100 dark:bg-blue-950 border border-slate-200 dark:border-blue-800/30 flex items-center justify-center text-slate-800 dark:text-white font-black text-lg">
                  {selectedPatient.fullName.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black uppercase text-slate-900 dark:text-blue-50">
                      {selectedPatient.fullName}
                    </h3>
                    <span className="px-2 py-0.5 rounded-none bg-slate-100 dark:bg-slate-900 text-[10px] text-slate-500 font-bold">
                      {selectedPatient.gender}, {selectedPatient.age}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 font-semibold mt-1">
                    <span className="text-amber-500 uppercase font-black">{selectedPatient.role}</span>
                    <span>•</span>
                    <span>{selectedPatient.vessel} ({selectedPatient.imoNumber})</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-blue-500" /> {selectedPatient.coordinates}</span>
                  </div>
                </div>
              </div>

              {/* Wearable Connectivity Indicator */}
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-blue-900/20 rounded-none p-3 flex items-center gap-4 shrink-0 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <div className="space-y-1">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    <span>Bio-Link: {selectedPatient.signalStrength}</span>
                  </div>
                  <p className="text-[9px] text-slate-400">Battery: {selectedPatient.wearableBattery}%</p>
                </div>
                <div className="border-l border-slate-200 dark:border-blue-900/30 pl-4 space-y-1">
                  <p>Wearable Synced</p>
                  <p className="text-[9px] text-slate-400 italic font-semibold">{selectedPatient.lastSync}</p>
                </div>
              </div>
            </div>

            {/* Vitals Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              
              {/* Heart Rate */}
              <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-none space-y-2 flex flex-col justify-between">
                <div className="flex justify-between items-center text-rose-500">
                  <span className="text-[9px] font-black uppercase tracking-wider">Heart Rate</span>
                  <Heart className="w-4 h-4 fill-current animate-pulse" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-blue-50">
                    {selectedPatient.vitals.heartRate} <span className="text-xs font-bold text-slate-400">bpm</span>
                  </p>
                  <p className="text-[8px] font-bold text-rose-500/80 uppercase mt-1">
                    {selectedPatient.vitals.heartRate > 100 || selectedPatient.vitals.heartRate < 60 ? '⚠️ High/Irregular' : '✓ Normal Range'}
                  </p>
                </div>
              </div>

              {/* BP */}
              <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-none space-y-2 flex flex-col justify-between">
                <div className="flex justify-between items-center text-blue-500">
                  <span className="text-[9px] font-black uppercase tracking-wider">Blood Pressure</span>
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-blue-50">
                    {selectedPatient.vitals.bloodPressure}
                  </p>
                  <p className="text-[8px] font-bold text-blue-500/80 uppercase mt-1">
                    {parseInt(selectedPatient.vitals.bloodPressure.split('/')[0]) > 140 ? '⚠️ Hypertensive' : '✓ Standard'}
                  </p>
                </div>
              </div>

              {/* SpO2 */}
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-none space-y-2 flex flex-col justify-between">
                <div className="flex justify-between items-center text-emerald-500">
                  <span className="text-[9px] font-black uppercase tracking-wider">Oxygen (SpO2)</span>
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-blue-50">
                    {selectedPatient.vitals.oxygenSat}%
                  </p>
                  <p className="text-[8px] font-bold text-emerald-500/80 uppercase mt-1">
                    {selectedPatient.vitals.oxygenSat < 94 ? '⚠️ Low Saturation' : '✓ Optimal'}
                  </p>
                </div>
              </div>

              {/* Temp */}
              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-none space-y-2 flex flex-col justify-between">
                <div className="flex justify-between items-center text-amber-500">
                  <span className="text-[9px] font-black uppercase tracking-wider">Temperature</span>
                  <Thermometer className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-blue-50">
                    {selectedPatient.vitals.temp.toFixed(1)}°C
                  </p>
                  <p className="text-[8px] font-bold text-amber-500/80 uppercase mt-1">
                    {selectedPatient.vitals.temp > 37.5 ? '⚠️ Pyrexia / Fever' : '✓ Normal'}
                  </p>
                </div>
              </div>

              {/* Hydration */}
              <div className="p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-none space-y-2 flex flex-col justify-between">
                <div className="flex justify-between items-center text-cyan-500">
                  <span className="text-[9px] font-black uppercase tracking-wider">Hydration Index</span>
                  <Droplet className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900 dark:text-blue-50">
                    {selectedPatient.vitals.hydration}%
                  </p>
                  <p className="text-[8px] font-bold text-cyan-500/80 uppercase mt-1">
                    {selectedPatient.vitals.hydration < 60 ? '⚠️ Dehydrated Alert' : '✓ Hydrated'}
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Active Complaint & Dynamic Trend Graph */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Complaint details */}
            <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" />
                Active Complaint & Symptomatic Log
              </h3>
              
              <div className="p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-blue-900/10 rounded-none space-y-3">
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                  <span>Onset: {selectedPatient.symptomOnset}</span>
                  <span className="text-rose-500">Pain Scale: {selectedPatient.painLevel}/10</span>
                </div>
                <h4 className="text-xs font-black text-[#FF9933] uppercase">
                  {selectedPatient.activeComplaint}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                  {selectedPatient.complaintDetails}
                </p>
              </div>

              {/* Pain & Fatigue Risk Factors */}
              <div className="grid grid-cols-2 gap-4 text-[10px] font-black uppercase tracking-wider">
                <div className="p-3 bg-red-500/5 rounded-none border border-red-500/10">
                  <p className="text-slate-400 mb-1">Pain Index (Wearable)</p>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full" style={{ width: `${selectedPatient.painLevel * 10}%` }}></div>
                  </div>
                  <p className="text-rose-500 mt-2 font-bold text-right">{selectedPatient.painLevel}/10 High</p>
                </div>
                <div className="p-3 bg-amber-500/5 rounded-none border border-amber-500/10">
                  <p className="text-slate-400 mb-1">Fatigue Coefficient</p>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full" style={{ width: `${selectedPatient.fatigueIndex}%` }}></div>
                  </div>
                  <p className="text-amber-500 mt-2 font-bold text-right">{selectedPatient.fatigueIndex}% Elevated</p>
                </div>
              </div>
            </div>

            {/* Vitals History Trend Chart */}
            <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  Synced Trend Log (24h)
                </h3>
              </div>
              <div className="h-[180px] w-full text-[10px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hrChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3b82f610" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} />
                    <YAxis stroke="#94a3b8" domain={['dataMin - 10', 'dataMax + 10']} fontSize={9} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '0px', color: '#fff', fontSize: '10px' }} />
                    <Area type="monotone" dataKey="Heart Rate" stroke="#ef4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHr)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">
                Real-Time Bio-Watch Heart Rate Telemetry Streams
              </div>
            </div>
          </div>

          {/* Section 3: AI Clinical Symptom Diagnostic Analysis */}
          <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-blue-900/20 pb-4">
              <div>
                <h3 className="text-sm font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  NEXIS Clinical Diagnostic Support
                </h3>
                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">Automated symptomatic assessment and clinical guideline generation.</p>
              </div>
              
              <button
                onClick={handleRunAnalysis}
                disabled={isAiLoading}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#FF9933] hover:bg-amber-600 disabled:bg-slate-400 active:scale-95 transition-all text-white text-[10px] font-black uppercase tracking-wider rounded-none shadow-md"
              >
                {isAiLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Synthesizing Diagnostic Vectors...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    {hasRunAnalysis[selectedPatient.id] ? 'Refresh AI Consultation' : 'Analyze Symptomatic Presentation'}
                  </>
                )}
              </button>
            </div>

            {aiAnalysis ? (
              <div className="p-6 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-blue-900/10 rounded-none text-xs space-y-4 text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-2">
                  <UserCheck className="w-4 h-4" />
                  ✦ Verified Clinical AI Output Sync Completed
                </div>
                <div className="markdown-body space-y-4">
                  {aiAnalysis.split('### ').map((block, idx) => {
                    if (!block.trim()) return null;
                    const lines = block.split('\n');
                    const title = lines[0];
                    const content = lines.slice(1).join('\n');
                    return (
                      <div key={idx} className="space-y-1.5">
                        <h4 className="text-xs font-black uppercase text-slate-950 dark:text-blue-200 tracking-wider">
                          {title}
                        </h4>
                        <p className="whitespace-pre-line text-slate-600 dark:text-slate-400">{content.trim()}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="pt-4 border-t border-slate-200/50 dark:border-blue-900/10 flex items-center justify-between text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                  <span>Authorized clinical helper recommendation only</span>
                  <span>System ID: NEXIS-CORE-V2.5</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-50 dark:bg-slate-950/20 rounded-none border border-dashed border-slate-200 dark:border-blue-900/10 text-slate-400 space-y-2">
                <AlertCircle className="w-8 h-8 mx-auto text-slate-400/80" />
                <p className="text-xs font-black uppercase tracking-wider text-slate-500">No Assessment Loaded</p>
                <p className="text-[10px] text-slate-400 max-w-sm mx-auto">
                  Click 'Analyze Symptomatic Presentation' to prompt the clinical core intelligence. It parses patient complaint details, wearable vital metrics, and past incidents to generate actionable remote diagnosis guidelines.
                </p>
              </div>
            )}
          </div>

          {/* Section 4: Patient History & Past Incident Patterns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Medical History */}
            <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                Declarative Medical History
              </h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Diagnosed Conditions & History</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPatient.history.map((h, idx) => (
                      <span key={idx} className="px-3 py-1 bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 rounded-none text-[10px] text-blue-600 dark:text-blue-300 font-bold uppercase">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase text-rose-400 tracking-wider mb-2">Primary Allergen Risk Profile</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPatient.allergies.map((a, idx) => (
                      <span key={idx} className="px-3 py-1 bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/20 rounded-none text-[10px] text-rose-500 font-black uppercase tracking-widest flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" />
                        {a}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Active Maintenance Medication</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPatient.medications.length > 0 ? (
                      selectedPatient.medications.map((m, idx) => (
                        <span key={idx} className="px-3 py-1 bg-slate-100 dark:bg-slate-900 text-[10px] text-slate-600 dark:text-slate-400 font-bold">
                          {m}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">No daily maintenance medication declared.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Past Incidents */}
            <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
                <Calendar className="w-4 h-4 text-rose-500" />
                Historic Shipboard Incident Patterns
              </h3>
              
              <div className="space-y-3 max-h-[220px] overflow-y-auto custom-scrollbar">
                {selectedPatient.pastIncidents.length > 0 ? (
                  selectedPatient.pastIncidents.map((incident, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-blue-900/10 rounded-none text-[10px] space-y-2">
                      <div className="flex justify-between items-center font-black uppercase">
                        <span className="text-rose-500">{incident.type}</span>
                        <span className="text-slate-400">{incident.date}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 font-medium">{incident.description}</p>
                      <p className="text-emerald-500 font-bold uppercase text-[9px] mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Outcome: {incident.outcome}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-slate-400 italic text-xs">
                    No historic clinical incident patterns on record for this seafarer.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 5: Actions - Prescription & Live Video Link Simulation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Live Video Uplink Simulator */}
            <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
                <Video className="w-4 h-4 text-[#FF9933]" />
                Sat-Comms Video Call Uplink
              </h3>

              {isUplinkActive ? (
                <div className="bg-slate-950 rounded-none overflow-hidden aspect-video relative flex flex-col justify-between p-4 text-white border border-blue-900/50">
                  
                  {/* Watermark */}
                  <div className="absolute top-4 left-4 flex items-center gap-1 bg-slate-900/80 px-2 py-1 rounded-none text-[8px] font-black uppercase tracking-widest text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                    Live Satellite Link
                  </div>

                  {/* Remote feed simulator */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                    <div className="w-24 h-24 rounded-full border-4 border-dashed border-slate-500 animate-spin"></div>
                  </div>

                  {/* Telemetry Stream Overlay */}
                  <div className="absolute bottom-4 left-4 bg-slate-900/80 p-3 rounded-none text-[9px] font-black uppercase border border-blue-900/30 space-y-1">
                    <p className="text-[#FF9933]">{selectedPatient.fullName}</p>
                    <p className="text-slate-400">{selectedPatient.vessel} • CABIN B-12</p>
                    <div className="flex items-center gap-1 text-rose-500">
                      <Heart className="w-3 h-3 fill-current animate-pulse" />
                      <span>{uplinkSimulatedHr} BPM</span>
                    </div>
                  </div>

                  {/* Call Controls */}
                  <div className="z-10 flex justify-between items-center w-full mt-auto">
                    <div className="text-xs bg-black/40 px-3 py-1 rounded-none font-mono">
                      {formatUplinkTime(uplinkSeconds)}
                    </div>
                    <button 
                      onClick={() => setIsUplinkActive(false)}
                      className="px-5 py-1.5 bg-rose-600 hover:bg-rose-700 font-black uppercase text-[10px] tracking-wider rounded-none shadow-lg"
                    >
                      Disconnect Uplink
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-100 dark:bg-slate-950/40 rounded-none aspect-video flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-200 dark:border-blue-900/10 space-y-3">
                  <PhoneCall className="w-10 h-10 text-amber-500 animate-bounce" />
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-800 dark:text-blue-50 tracking-wider">Establish Satellite Video Link</h4>
                    <p className="text-[10px] text-slate-400 max-w-xs mx-auto mt-1 font-semibold">
                      Establish an encrypted medical tele-consultation stream directly with the onboard first aid cabin.
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsUplinkActive(true)}
                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-black uppercase text-[10px] tracking-widest rounded-none shadow-md active:scale-95 transition-all"
                  >
                    Initiate Satellite Uplink
                  </button>
                </div>
              )}
            </div>

            {/* Medication chest dispenser */}
            <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/30 rounded-none p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-black uppercase text-slate-800 dark:text-blue-50 tracking-widest flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-500" />
                Medical Chest Rx Dispatcher
              </h3>
              
              <form onSubmit={handleDispenseMedication} className="space-y-3">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Select Shipboard Chest Drug</label>
                  <select
                    value={prescribedMed}
                    onChange={(e) => setPrescribedMed(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    required
                  >
                    <option value="">-- Choose certified medication --</option>
                    <option value="Amoxicillin 500mg (Cap)">Amoxicillin 500mg (Antibiotic)</option>
                    <option value="Paracetamol 500mg (Tab)">Paracetamol 500mg (Antipyretic/Analgesic)</option>
                    <option value="Albuterol Inhaler (100mcg/puff)">Albuterol Inhaler (Bronchodilator)</option>
                    <option value="Loperamide 2mg (Cap)">Loperamide 2mg (Anti-diarrheal)</option>
                    <option value="Epinephrine Auto-Injector (0.3mg)">Epinephrine Auto-Injector (Emergency)</option>
                    <option value="Hydrocortisone 1% Cream (Tube)">Hydrocortisone 1% Cream (Topical)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Clinical Instructions & Dosages</label>
                  <textarea
                    value={prescriptionNote}
                    onChange={(e) => setPrescriptionNote(e.target.value)}
                    placeholder="e.g. Administer 1 capsule twice daily after meals for 5 days. Absolute rest in cabin."
                    rows={2}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!prescribedMed}
                  className="w-full flex items-center justify-center gap-1.5 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest rounded-none shadow-lg transition-all"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  Dispatch Prescription to Crew Cabin
                </button>
              </form>
            </div>
          </div>

        </div>

      </div>

      {/* Intake Drawer Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-[#111d2b] border border-slate-200 dark:border-blue-900/40 rounded-none w-full max-w-xl p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-blue-900/20 pb-4 mb-4 shrink-0">
              <h3 className="text-sm font-black uppercase text-slate-900 dark:text-blue-50 tracking-widest">
                New Mobile Incident Intake
              </h3>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white font-black text-xs uppercase"
              >
                Close ✕
              </button>
            </div>

            <form onSubmit={handleCreatePatient} className="space-y-4 overflow-y-auto custom-scrollbar pr-1 flex-1 pb-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. John Doe"
                    required
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Crew Role</label>
                  <input
                    type="text"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    placeholder="e.g. Chief Engineer"
                    required
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Age</label>
                  <input
                    type="number"
                    value={formAge}
                    onChange={(e) => setFormAge(Number(e.target.value))}
                    min={18}
                    max={70}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Gender</label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Vessel</label>
                  <input
                    type="text"
                    value={formVessel}
                    onChange={(e) => setFormVessel(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Active Medical Complaint</label>
                <input
                  type="text"
                  value={formComplaint}
                  onChange={(e) => setFormComplaint(e.target.value)}
                  placeholder="e.g. Throbbing localized pain or dizziness"
                  required
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Complaint Details & Symptom Description</label>
                <textarea
                  value={formDetails}
                  onChange={(e) => setFormDetails(e.target.value)}
                  rows={2}
                  placeholder="Describe specific symptoms, fever trends, or other mobile declarations..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Onset of Symptoms</label>
                  <input
                    type="text"
                    value={formOnset}
                    onChange={(e) => setFormOnset(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Pain Level (1-10)</label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={formPain}
                    onChange={(e) => setFormPain(Number(e.target.value))}
                    className="w-full mt-2"
                  />
                  <div className="text-right text-[10px] font-black text-rose-500">{formPain}/10</div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-blue-900/10 rounded-none space-y-3">
                <p className="text-[10px] font-black uppercase text-slate-400">Mobile Wearable Biometrics Input</p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400">HR (BPM)</label>
                    <input type="number" value={formHR} onChange={(e) => setFormHR(Number(e.target.value))} className="w-full p-2 bg-white dark:bg-slate-900 rounded-none text-xs" />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400">BP</label>
                    <input type="text" value={formBP} onChange={(e) => setFormBP(e.target.value)} className="w-full p-2 bg-white dark:bg-slate-900 rounded-none text-xs" />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400">SpO2 (%)</label>
                    <input type="number" value={formO2} onChange={(e) => setFormO2(Number(e.target.value))} className="w-full p-2 bg-white dark:bg-slate-900 rounded-none text-xs" />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400">Temp (°C)</label>
                    <input type="number" step="0.1" value={formTemp} onChange={(e) => setFormTemp(Number(e.target.value))} className="w-full p-2 bg-white dark:bg-slate-900 rounded-none text-xs" />
                  </div>
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400">Hydration (%)</label>
                    <input type="number" value={formHydration} onChange={(e) => setFormHydration(Number(e.target.value))} className="w-full p-2 bg-white dark:bg-slate-900 rounded-none text-xs" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Medical History (comma-separated)</label>
                  <input
                    type="text"
                    value={formHistory}
                    onChange={(e) => setFormHistory(e.target.value)}
                    placeholder="e.g. Mild Hypertension, Asthma"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-black uppercase text-slate-400 mb-1">Allergies (comma-separated)</label>
                  <input
                    type="text"
                    value={formAllergies}
                    onChange={(e) => setFormAllergies(e.target.value)}
                    placeholder="e.g. Penicillin, Peanuts"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-blue-900/20 rounded-none text-xs text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase tracking-widest rounded-none shadow-lg mt-4"
              >
                Intake Crew Incident & Sync Wearable
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeleMedicineManager;
