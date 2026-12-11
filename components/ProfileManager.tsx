
import React, { useState, useMemo } from 'react';
import { PatientProfile, EmergencyContact, Medication, SecurityProtocol, EHRRecord } from '../types';
import { MOCK_PATIENTS, MOCK_MEDICATIONS, MOCK_SECURITY_PROTOCOLS, MOCK_EHR_RECORDS } from '../constants';
import { GoogleGenAI } from "@google/genai";
import { getMedicationSafetyReview, optimizeClinicalNote, getGeminiApiKey } from '../services/gemini';
import { UniversalPaymentGateway } from './UniversalPaymentGateway';
import { BiometricSummaryWidget } from './BiometricSummaryWidget';

const ProfileManager: React.FC<{ isDarkMode?: boolean }> = ({ isDarkMode }) => {
  const [profiles, setProfiles] = useState<PatientProfile[]>(MOCK_PATIENTS);
  const [medications, setMedications] = useState<Medication[]>(MOCK_MEDICATIONS);
  const [ehrRecords, setEhrRecords] = useState<EHRRecord[]>(MOCK_EHR_RECORDS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeView, setActiveView] = useState<'profiles' | 'meds' | 'records' | 'security' | 'subscription'>('profiles');
  const [isSyncingEHR, setIsSyncingEHR] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // New AI states
  const [safetyReview, setSafetyReview] = useState<string | null>(null);
  const [isReviewingMeds, setIsReviewingMeds] = useState(false);
  const [isOptimizingNoteId, setIsOptimizingNoteId] = useState<string | null>(null);

  // Subscription / Plan states with India UPI integrations
  const [currentPlan, setCurrentPlan] = useState<string>('foundation');
  const [activeUpgradePlan, setActiveUpgradePlan] = useState<{ id: string; name: string; price: number } | null>(null);

  const initialFormState: PatientProfile = {
    id: '',
    fullName: '',
    dob: '',
    gender: '',
    bloodType: '',
    email: '',
    phone: '',
    address: '',
    lat: 37.7749,
    lng: -122.4194,
    medicalHistory: '',
    allergies: '',
    insuranceProvider: '',
    policyNumber: '',
    groupNumber: '',
    isPrimary: false,
    emergencyContact: {
      name: '',
      relationship: '',
      phone: ''
    }
  };

  const [formData, setFormData] = useState<PatientProfile>(initialFormState);

  const handleEdit = (profile: PatientProfile) => {
    setFormData(profile);
    setEditingId(profile.id);
    setIsAdding(false);
  };

  const handleAdd = () => {
    setFormData({ ...initialFormState, id: Date.now().toString() });
    setIsAdding(true);
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setProfiles(prev => prev.map(p => p.id === editingId ? formData : p));
    } else {
      setProfiles(prev => [...prev, formData]);
    }
    setEditingId(null);
    setIsAdding(false);
  };

  const logDose = (medId: string) => {
    setMedications(prev => prev.map(med => {
      if (med.id === medId) {
        return {
          ...med,
          remaining: Math.max(0, med.remaining - 1),
          adherenceHistory: [
            ...(med.adherenceHistory || []),
            { timestamp: new Date().toISOString(), status: 'taken' }
          ]
        };
      }
      return med;
    }));
  };

  const syncWithEHR = () => {
    setIsSyncingEHR(true);
    setTimeout(() => {
      setIsSyncingEHR(false);
    }, 2500);
  };

  const generateAISummary = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze and provide a clear, concise health summary for a patient with these medical records: ${JSON.stringify(ehrRecords)}. 
        Focus on active conditions, recent labs, and key maintenance requirements. Keep it professional and empathetic.`,
        config: {
          systemInstruction: "You are a clinical coordinator at NextCare AI.",
          temperature: 0.4,
        }
      });
      setAiSummary(response.text || "Summary unavailable at this time.");
    } catch (e) {
      setAiSummary("NEXIS: Clinical summarization engine encountered a sync error.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSafetyReview = async () => {
    setIsReviewingMeds(true);
    const review = await getMedicationSafetyReview(medications);
    setSafetyReview(review);
    setIsReviewingMeds(false);
  };

  const handleOptimizeNote = async (recordId: string, currentNote: string) => {
    setIsOptimizingNoteId(recordId);
    const optimized = await optimizeClinicalNote(currentNote);
    setEhrRecords(prev => prev.map(rec => rec.id === recordId ? { ...rec, notes: optimized } : rec));
    setIsOptimizingNoteId(null);
  };

  const calculateAge = (dob: string) => {
    if (!dob) return 'N/A';
    const birthDate = new Date(dob);
    const difference = Date.now() - birthDate.getTime();
    const ageDate = new Date(difference);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  const adherencePercentage = useMemo(() => 94, []);

  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'condition': return 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z';
      case 'lab': return 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z';
      case 'immunization': return 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z';
      case 'procedure': return 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z';
      default: return 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z';
    }
  };

  const getRecordColor = (type: string, isDark: boolean) => {
    switch (type) {
      case 'condition': return isDark ? 'text-rose-400 bg-rose-950/40 border border-rose-800/40' : 'text-rose-500 bg-rose-50';
      case 'lab': return isDark ? 'text-blue-400 bg-blue-950/40 border border-blue-800/40' : 'text-blue-500 bg-blue-50';
      case 'immunization': return isDark ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800/40' : 'text-emerald-500 bg-emerald-50';
      case 'procedure': return isDark ? 'text-purple-400 bg-purple-950/40 border border-purple-800/40' : 'text-purple-500 bg-purple-50';
      default: return isDark ? 'text-slate-400 bg-slate-800' : 'text-slate-500 bg-slate-50';
    }
  };

  const isDark = isDarkMode; 

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-2xl font-bold tracking-tight transition-colors ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>Health Profile Center</h2>
          <p className="text-slate-500">Clinical records, medication adherence, and security protocols.</p>
        </div>
        <div className={`flex p-1 rounded-none shadow-xl overflow-x-auto border ${isDark ? 'bg-white/10 border-blue-800/30 backdrop-blur-md' : 'bg-slate-100 border-slate-200'}`}>
          {['profiles', 'meds', 'records', 'subscription', 'security'].map(view => (
            <button 
              key={view}
              onClick={() => setActiveView(view as any)}
              className={`px-4 py-2 rounded-none text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeView === view ? 'bg-amber-500 text-white shadow-lg' : (isDark ? 'text-blue-300/60 hover:text-amber-400' : 'text-slate-600 hover:text-amber-500')}`}
            >
              {view === 'records' ? 'Medical Records' : view === 'subscription' ? 'Subscription Plans' : view}
            </button>
          ))}
        </div>
      </div>

      {/* Real-time Aggregated Biometric Stats Summary Widget */}
      <BiometricSummaryWidget isDarkMode={isDark} />

      {activeView === 'profiles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-4">
          {profiles.map(profile => (
            <div key={profile.id} className={`rounded-none shadow-xl border hover:shadow-2xl hover:-translate-y-1 transition-all overflow-hidden group ${isDark ? 'bg-[#23324a] border-blue-800' : 'bg-white border-slate-200'}`}>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-amber-500/20 border border-amber-500/30 rounded-none flex items-center justify-center text-amber-500 font-bold text-xl ring-4 ring-amber-500/5">
                    {profile.fullName.charAt(0)}
                  </div>
                  {profile.isPrimary && (
                    <span className="bg-amber-100/10 text-amber-500 border border-amber-500/30 text-[10px] font-bold px-2 py-1 rounded-none uppercase tracking-wider">Primary</span>
                  )}
                </div>
                <h3 className={`text-lg font-bold mb-1 ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>{profile.fullName}</h3>
                <p className={`text-sm mb-4 ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>{calculateAge(profile.dob)} years old • {profile.bloodType} Blood Type</p>
                <div className={`space-y-3 pt-4 border-t text-sm ${isDark ? 'border-blue-800/50 text-blue-200/80' : 'border-slate-100 text-slate-600'}`}>
                  <div className="flex items-center gap-3"><svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2v10a2 2 0 002 2z" /></svg>{profile.email}</div>
                </div>
              </div>
              <div className={`px-6 py-4 flex gap-3 border-t ${isDark ? 'bg-[#1b263b] border-blue-800' : 'bg-slate-50 border-slate-100'}`}>
                <button onClick={() => handleEdit(profile)} className={`flex-1 py-2 rounded-none text-sm font-semibold hover:bg-amber-600 transition-all shadow-sm border ${isDark ? 'bg-[#23324a] border-blue-700 text-blue-100' : 'bg-white border-slate-200 text-slate-700'}`}>Edit Details</button>
              </div>
            </div>
          ))}
          <button onClick={handleAdd} className={`border-2 border-dashed rounded-none p-6 flex flex-col items-center justify-center transition-all group ${isDark ? 'border-blue-800 text-blue-500/40 bg-[#23324a]/20 hover:border-amber-500/40 hover:text-amber-500' : 'border-slate-300 text-slate-400 bg-slate-50 hover:border-amber-500 hover:text-amber-600'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors ${isDark ? 'bg-blue-900/20 group-hover:bg-amber-950/20' : 'bg-slate-100 group-hover:bg-amber-50'}`}><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg></div>
            <p className="font-semibold text-sm">Add New Member</p>
          </button>
        </div>
      )}

      {activeView === 'records' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between mb-2">
               <h3 className="text-sm font-black text-blue-300/50 uppercase tracking-widest">Electronic Health Records</h3>
               <button 
                onClick={syncWithEHR}
                disabled={isSyncingEHR}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 text-amber-500 rounded-none border border-amber-500/20 text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 hover:text-white transition-all disabled:opacity-50 shadow-lg shadow-amber-500/5"
               >
                 {isSyncingEHR ? (
                   <>
                    <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Syncing EHR Hub...
                   </>
                 ) : (
                   <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                    Sync external EHR
                   </>
                 )}
               </button>
            </div>

            <div className="space-y-4">
              {ehrRecords.map((record) => (
                <div key={record.id} className="bg-[#23324a] p-6 rounded-none shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-blue-800 flex gap-6 hover:shadow-2xl hover:border-blue-700 transition-all group">
                   <div className={`w-14 h-14 rounded-none flex items-center justify-center shrink-0 ${getRecordColor(record.type, true)}`}>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={getRecordIcon(record.type)} />
                      </svg>
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-lg font-bold text-blue-50 truncate">{record.title}</h4>
                        <div className="flex items-center gap-3">
                           <button 
                            onClick={() => handleOptimizeNote(record.id, record.notes || '')}
                            disabled={isOptimizingNoteId === record.id}
                            className={`px-3 py-1 rounded-none text-[9px] font-black uppercase tracking-widest transition-all ${isOptimizingNoteId === record.id ? 'bg-amber-500/20 text-amber-500 cursor-wait' : 'bg-white/5 text-blue-400 hover:bg-amber-500 hover:text-white'}`}
                           >
                              {isOptimizingNoteId === record.id ? 'Refining...' : 'AI Refine Note'}
                           </button>
                           <span className="text-[10px] font-black text-blue-300/40 uppercase tracking-widest">{new Date(record.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mb-3">
                         <span className={`px-2 py-0.5 rounded-none text-[9px] font-black uppercase tracking-tighter ${getRecordColor(record.type, true)}`}>{record.type}</span>
                         <span className="text-[10px] text-blue-400/70 font-bold uppercase">{record.status}</span>
                      </div>
                      
                      {record.type === 'lab' && record.value && (
                        <div className="bg-[#1b263b] p-4 rounded-none mb-3 flex items-center justify-between border border-blue-800/50">
                           <div>
                              <p className="text-[9px] font-black text-blue-400/40 uppercase mb-0.5">Measurement</p>
                              <p className="text-xl font-black text-blue-50">{record.value} <span className="text-sm text-blue-400/60">{record.unit}</span></p>
                           </div>
                           <div className="text-right">
                              <p className="text-[9px] font-black text-blue-400/40 uppercase mb-0.5">Reference Range</p>
                              <p className="text-xs font-bold text-blue-300">{record.referenceRange}</p>
                           </div>
                        </div>
                      )}

                      <p className="text-sm text-blue-200/60 font-medium leading-relaxed">{record.notes}</p>
                      <div className="mt-4 pt-4 border-t border-blue-800/50 flex justify-between items-center">
                         <p className="text-[10px] text-blue-400/40 font-medium uppercase tracking-tight">Facility: <span className="font-bold text-blue-200">{record.facility}</span></p>
                         <p className="text-[10px] text-blue-400/40 font-medium uppercase tracking-tight">Provider: <span className="font-bold text-blue-200">{record.provider}</span></p>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
             <div className="bg-[#23324a] rounded-none p-8 text-white relative overflow-hidden group shadow-2xl border border-blue-700/50">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                <h4 className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                   AI Clinical Synthesis
                </h4>
                
                {isAnalyzing ? (
                   <div className="py-10 flex flex-col items-center gap-4 animate-pulse">
                      <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-[10px] font-black uppercase text-amber-400 tracking-widest">Synthesizing records...</p>
                   </div>
                ) : aiSummary ? (
                   <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                      <div className="prose prose-sm prose-invert leading-relaxed text-xs opacity-90 mb-8 whitespace-pre-wrap">{aiSummary}</div>
                      <button onClick={generateAISummary} className="text-[10px] font-black text-amber-400 uppercase tracking-widest hover:underline decoration-amber-500/50">Refresh Analysis</button>
                   </div>
                ) : (
                   <div className="text-center py-6">
                      <p className="text-xs text-blue-200/60 font-medium mb-6">Need a concise summary of your longitudinal medical history?</p>
                      <button 
                        onClick={generateAISummary}
                        className="w-full py-4 bg-amber-500 text-white rounded-none font-black uppercase tracking-widest text-[10px] hover:bg-amber-600 transition-all shadow-xl shadow-amber-500/20"
                      >
                        Generate Clinical Overview
                      </button>
                   </div>
                )}
             </div>

             <div className="bg-[#23324a] p-6 rounded-none shadow-lg border border-blue-800">
                <h4 className="text-[10px] font-black text-blue-300/40 uppercase tracking-widest mb-6">Patient Bio-Identity</h4>
                <div className="space-y-4">
                   <div className="flex justify-between items-center py-3 border-b border-blue-800/50">
                      <span className="text-xs font-medium text-blue-300/60">Primary Clinician</span>
                      <span className="text-xs font-bold text-blue-50">Dr. Sarah Jenkins</span>
                   </div>
                   <div className={`flex justify-between items-center py-3 border-b border-blue-800/50`}>
                      <span className="text-xs font-medium text-blue-300/60">Blood Type</span>
                      <span className="text-xs font-bold text-amber-500">A+ Positive</span>
                   </div>
                   <div className="flex justify-between items-center py-3 border-b border-blue-800/50">
                      <span className="text-xs font-medium text-blue-300/60">Allergies</span>
                      <span className="text-xs font-bold text-rose-400">Peanuts, Penicillin</span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}

      {activeView === 'meds' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between mb-4">
               <h3 className="text-sm font-black text-blue-300/60 uppercase tracking-widest">Active Prescriptions</h3>
               <button 
                onClick={handleSafetyReview}
                disabled={isReviewingMeds}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-none text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
               >
                 {isReviewingMeds ? (
                   <>
                    <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Reviewing safety...
                   </>
                 ) : (
                   <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944" /></svg>
                    Safety Interaction Check
                   </>
                 )}
               </button>
            </div>

            {medications.map(med => (
              <div key={med.id} className="bg-[#23324a] p-6 rounded-none shadow-sm border border-blue-800 flex items-center gap-6 group hover:shadow-md transition-shadow">
                <div className={`w-16 h-16 rounded-none flex items-center justify-center text-2xl shadow-inner ${med.category === 'maintenance' ? 'bg-blue-900/40 text-blue-400' : 'bg-amber-950/30 text-amber-500'}`}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-lg font-bold text-blue-50">{med.name}</h4>
                    <span className="text-[10px] font-black uppercase text-blue-300/40 bg-white/5 px-2 py-0.5 rounded-none">{med.category}</span>
                  </div>
                  <p className="text-sm text-blue-200/60 font-medium">{med.dosage} • {med.frequency}</p>
                  <div className="mt-4 flex items-center gap-4">
                     <div className="flex-1 bg-blue-900/40 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full transition-all duration-1000" style={{ width: `${(med.remaining / med.totalQuantity) * 100}%` }}></div>
                     </div>
                     <span className="text-[10px] font-bold text-blue-300/40 uppercase tracking-widest">{med.remaining} Units Left</span>
                  </div>
                </div>
                <div className="text-center px-4 border-l border-blue-800/50">
                   <p className="text-[10px] text-blue-300/40 font-black uppercase mb-1">Next Dose</p>
                   <p className="text-lg font-bold text-blue-50 mb-3">{med.nextDose}</p>
                   <button 
                    onClick={() => logDose(med.id)}
                    className="w-full py-2 px-4 bg-white/5 text-blue-200 text-xs font-bold rounded-none hover:bg-amber-600 hover:text-white transition-colors border border-white/5"
                   >
                     Log Dose
                   </button>
                </div>
              </div>
            ))}

            {safetyReview && (
              <div className="mt-10 p-8 rounded-none bg-rose-950/20 border border-rose-900/30 animate-in slide-in-from-bottom-4 duration-500">
                 <div className="flex items-center justify-between mb-6">
                    <h4 className="text-xs font-black text-rose-400 uppercase tracking-[0.2em] flex items-center gap-2">
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                       AI Safety Review Summary
                    </h4>
                    <button onClick={() => setSafetyReview(null)} className="text-[9px] font-bold text-rose-400 uppercase hover:underline">Dismiss Report</button>
                 </div>
                 <div className="prose prose-sm prose-invert leading-relaxed text-blue-100 whitespace-pre-wrap text-sm italic opacity-90">
                    {safetyReview}
                 </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
             <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 rounded-none text-white shadow-xl shadow-amber-900/10 relative overflow-hidden group">
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
                <h4 className="text-xs font-black uppercase tracking-widest mb-4 opacity-80">Adherence Score</h4>
                <div className="flex items-baseline gap-2 mb-2">
                   <span className="text-5xl font-black">{adherencePercentage}%</span>
                   <span className="text-lg font-bold opacity-60">Weekly</span>
                </div>
                <p className="text-amber-50 text-xs leading-relaxed font-medium">Excellent consistency, Alex. Your recovery timeline is 12% faster than baseline predictions due to high adherence.</p>
             </div>
          </div>
        </div>
      )}

      {activeView === 'subscription' && (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
          {activeUpgradePlan ? (
            <div className="max-w-xl mx-auto bg-[#1b263b] p-8 rounded-none border border-blue-800 shadow-2xl relative">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-black text-blue-50 uppercase tracking-wider">UPGRADE SECURE HANDSHAKE</h3>
                <button 
                  onClick={() => setActiveUpgradePlan(null)}
                  className="text-xs text-blue-400 hover:text-white uppercase font-black"
                >
                  Back to plans
                </button>
              </div>
              <UniversalPaymentGateway
                amountUsd={activeUpgradePlan.price}
                planName={activeUpgradePlan.name}
                onSuccess={() => {
                  setCurrentPlan(activeUpgradePlan.id);
                  setActiveUpgradePlan(null);
                }}
                onCancel={() => setActiveUpgradePlan(null)}
              />
            </div>
          ) : (
            <div className="space-y-8">
              {/* Current Active Plan Status Banner */}
              <div className="bg-gradient-to-r from-blue-950 via-[#131f37] to-slate-950 border border-amber-500/30 p-8 rounded-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
                    <h3 className="text-xs font-black text-emerald-400 uppercase tracking-[0.2em]">Active Subscriptions Found</h3>
                  </div>
                  <h4 className="text-2xl font-black text-white uppercase italic">
                    NEXIS TIER: {currentPlan.toUpperCase()}
                  </h4>
                  <p className="text-xs text-blue-300/60 mt-1">Sovereign clinical license activated for Alex Care. Billed via secure UPI ledger.</p>
                </div>
                <div className="bg-[#23324a] px-6 py-3 rounded-none border border-blue-800/80 text-center md:text-right">
                  <p className="text-[10px] text-blue-400 font-black uppercase mb-0.5">Next Renewal Date</p>
                  <p className="text-sm font-bold text-blue-50">August 06, 2026</p>
                </div>
              </div>

              {/* Tiers Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    id: 'foundation',
                    name: 'Foundation',
                    price: 2499,
                    features: ['Core Clinical Telemetry', 'Secure AI Diagnosis', 'Electronic Health Records (EHR)', 'Basic Adherence Tracking'],
                    desc: 'Essential seafarer health monitors and smart AI medical assistant pipelines.',
                    color: 'from-blue-900/40 to-slate-900'
                  },
                  {
                    id: 'regional',
                    name: 'Regional License',
                    price: 8999,
                    features: ['All Foundation Core', 'Interactive GIS Health Map', 'Field Operations & Dispatch', 'Emergency Roster Planning'],
                    desc: 'Comprehensive fleet monitoring and field logistics management for regional operators.',
                    color: 'from-amber-950/20 to-slate-900 border-amber-500/20'
                  },
                  {
                    id: 'enterprise',
                    name: 'Enterprise Sovereign',
                    price: 24500,
                    features: ['All Regional Features', 'Pharma MES/ERP Access', 'ORC.HITA Compliance Audits', 'Agentic PLM Automation', 'Sovereign SAM/HAM Orchestration'],
                    desc: 'Ultimate sovereign enterprise suite including custom ledger compliance, PLM validation, and complete command.',
                    color: 'from-emerald-950/20 to-slate-900 border-emerald-500/20'
                  }
                ].map(tier => {
                  const isCurrent = currentPlan === tier.id;
                  return (
                    <div 
                      key={tier.id} 
                      className={`bg-gradient-to-b ${tier.color} p-8 rounded-none border shadow-xl flex flex-col justify-between group transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl ${isCurrent ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-blue-900/40'}`}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-amber-500 transition-colors">{tier.name}</span>
                          {isCurrent && (
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase px-2.5 py-1 rounded-none tracking-wider animate-pulse">ACTIVE PLAN</span>
                          )}
                        </div>
                        <div className="flex items-baseline gap-1 mb-4">
                          <span className="text-3xl font-black text-white">${tier.price.toLocaleString()}</span>
                          <span className="text-xs text-slate-400 font-medium">/ month</span>
                        </div>
                        <p className="text-xs text-blue-200/60 leading-relaxed mb-6 font-medium">{tier.desc}</p>
                        
                        <div className="space-y-3 pt-6 border-t border-blue-900/40">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Capabilities Included:</p>
                          {tier.features.map((feat, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs text-blue-100/80">
                              <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                              <span className="font-medium">{feat}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8">
                        {isCurrent ? (
                          <div className="w-full text-center py-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-none text-xs font-black uppercase tracking-widest">
                            Licensed active
                          </div>
                        ) : (
                          <button
                            onClick={() => setActiveUpgradePlan({ id: tier.id, name: tier.name, price: tier.price })}
                            className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-none text-xs font-black uppercase tracking-[0.15em] transition-all shadow-xl shadow-amber-500/5 group-hover:shadow-amber-500/15"
                          >
                            Upgrade via UPI
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Secure certification footer banner */}
              <div className="bg-[#1b263b] border border-blue-900/30 p-6 rounded-none flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-400">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-none bg-blue-950 flex items-center justify-center text-amber-500 font-black">₹</div>
                  <div>
                    <p className="font-bold text-blue-100">Localized Billing for India</p>
                    <p className="text-[10px] text-slate-500">Supports all major banks, UPI handles, and real-time QR payments.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
                  <span>NPCI certified</span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                  <span>AES-256 encrypted</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeView === 'security' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-black uppercase tracking-widest ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
              Platform Security Protocols & Cryptographic Assurances
            </h3>
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-none text-[10px] font-black uppercase tracking-wider">
              System Hardened • 100% Compliant
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_SECURITY_PROTOCOLS.map(proto => (
              <div 
                key={proto.id}
                className={`p-6 rounded-none border shadow-xl flex flex-col justify-between ${
                  isDark ? 'bg-[#23324a] border-blue-800' : 'bg-white border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-none bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </span>
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-none bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {proto.status}
                    </span>
                  </div>
                  <h4 className={`text-base font-bold mb-1 ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>{proto.name}</h4>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-blue-200/60' : 'text-slate-500'}`}>{proto.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-blue-900/30 flex justify-between items-center text-[10px]">
                  <span className={isDark ? 'text-blue-300/40' : 'text-slate-400'}>Standard: <strong className="font-bold text-blue-200">{proto.standard}</strong></span>
                  <span className="text-emerald-400 font-bold uppercase tracking-wider">Verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileManager;
