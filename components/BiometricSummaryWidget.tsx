import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import {
  Heart,
  Moon,
  Activity,
  Flame,
  Footprints,
  TrendingUp,
  Zap,
  Radio,
  Clock,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  Info
} from 'lucide-react';

interface BiometricSummaryWidgetProps {
  isDarkMode?: boolean;
}

// 24-Hour Heart Rate Data
const HOURLY_HEART_RATE = [
  { time: '00:00', hr: 58, min: 54, max: 62 },
  { time: '02:00', hr: 56, min: 53, max: 60 },
  { time: '04:00', hr: 55, min: 52, max: 58 },
  { time: '06:00', hr: 62, min: 58, max: 70 },
  { time: '08:00', hr: 74, min: 66, max: 84 },
  { time: '10:00', hr: 68, min: 62, max: 78 },
  { time: '12:00', hr: 72, min: 64, max: 82 },
  { time: '14:00', hr: 65, min: 60, max: 74 },
  { time: '16:00', hr: 78, min: 68, max: 92 },
  { time: '18:00', hr: 71, min: 63, max: 80 },
  { time: '20:00', hr: 64, min: 59, max: 72 },
  { time: '22:00', hr: 60, min: 56, max: 65 },
];

// Past 7 Days Sleep Architecture Data
const SLEEP_HISTORY = [
  { day: 'Mon', score: 84, hours: 7.2, deep: 1.6, rem: 1.8, light: 3.4, awake: 0.4 },
  { day: 'Tue', score: 79, hours: 6.8, deep: 1.3, rem: 1.5, light: 3.5, awake: 0.5 },
  { day: 'Wed', score: 91, hours: 8.1, deep: 2.1, rem: 2.0, light: 3.6, awake: 0.4 },
  { day: 'Thu', score: 86, hours: 7.5, deep: 1.8, rem: 1.9, light: 3.4, awake: 0.4 },
  { day: 'Fri', score: 82, hours: 7.0, deep: 1.5, rem: 1.7, light: 3.3, awake: 0.5 },
  { day: 'Sat', score: 94, hours: 8.4, deep: 2.3, rem: 2.2, light: 3.5, awake: 0.4 },
  { day: 'Sun', score: 89, hours: 7.8, deep: 1.9, rem: 2.0, light: 3.5, awake: 0.4 },
];

// Hourly Activity & Step Cadence Data
const HOURLY_ACTIVITY = [
  { time: '06:00', steps: 420, intensity: 15, activeCals: 30 },
  { time: '08:00', steps: 1650, intensity: 58, activeCals: 110 },
  { time: '10:00', steps: 890, intensity: 32, activeCals: 65 },
  { time: '12:00', steps: 1420, intensity: 45, activeCals: 95 },
  { time: '14:00', steps: 780, intensity: 28, activeCals: 55 },
  { time: '16:00', steps: 1980, intensity: 68, activeCals: 140 },
  { time: '18:00', steps: 1240, intensity: 42, activeCals: 85 },
  { time: '20:00', steps: 660, intensity: 20, activeCals: 45 },
];

export const BiometricSummaryWidget: React.FC<BiometricSummaryWidgetProps> = ({ isDarkMode }) => {
  const [selectedMetric, setSelectedMetric] = useState<'rhr' | 'sleep' | 'activity'>('rhr');
  const [timeRange, setTimeRange] = useState<'today' | 'week'>('today');
  const [livePulse, setLivePulse] = useState(62);
  const [pulseDirection, setPulseDirection] = useState<'up' | 'down' | 'steady'>('steady');
  const [isLiveTelemetry, setIsLiveTelemetry] = useState(true);

  // Simulated live pulse sensor update every 3 seconds
  useEffect(() => {
    if (!isLiveTelemetry) return;
    const interval = setInterval(() => {
      setLivePulse(prev => {
        const delta = Math.floor(Math.random() * 3) - 1; // -1, 0, or +1
        const next = Math.max(58, Math.min(68, prev + delta));
        setPulseDirection(next > prev ? 'up' : next < prev ? 'down' : 'steady');
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [isLiveTelemetry]);

  // Aggregated Overall Readiness Score calculation
  const readinessScore = useMemo(() => {
    const hrFactor = livePulse <= 64 ? 94 : livePulse <= 72 ? 88 : 80;
    const sleepFactor = 89;
    const activityFactor = 92;
    return Math.round((hrFactor * 0.35) + (sleepFactor * 0.35) + (activityFactor * 0.3));
  }, [livePulse]);

  const isDark = isDarkMode ?? true;

  return (
    <div className={`rounded-none border transition-all duration-300 overflow-hidden shadow-2xl mb-8 ${
      isDark 
        ? 'bg-gradient-to-b from-[#1b263b] to-[#162033] border-blue-800/80 shadow-[0_20px_50px_rgba(0,0,0,0.35)]' 
        : 'bg-white border-slate-200/90 shadow-[0_15px_40px_rgba(0,0,0,0.06)]'
    }`}>
      {/* Widget Header & Live Stream Telemetry Bar */}
      <div className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
        isDark ? 'border-blue-800/60 bg-[#151f30]/80' : 'border-slate-100 bg-slate-50/70'
      }`}>
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping absolute opacity-75"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative"></span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-black tracking-[0.18em] uppercase ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                LIVE BIOMETRIC TELEMETRY
              </span>
              <span className={`text-[9px] px-1.5 py-0.5 rounded-none font-bold uppercase tracking-wider ${
                isDark ? 'bg-blue-900/40 text-blue-300 border border-blue-700/50' : 'bg-slate-200 text-slate-700'
              }`}>
                SENSOR ID: NX-904B
              </span>
            </div>
            <p className={`text-xs font-semibold ${isDark ? 'text-blue-100' : 'text-slate-800'}`}>
              Real-Time Seafarer Physiological Profile & Recovery Index
            </p>
          </div>
        </div>

        {/* Global Controls: Time Filter & Readiness Score */}
        <div className="flex items-center gap-3">
          {/* Live stream toggle */}
          <button
            onClick={() => setIsLiveTelemetry(!isLiveTelemetry)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-none text-[10px] font-black uppercase tracking-wider transition-all border ${
              isLiveTelemetry
                ? (isDark ? 'bg-emerald-950/40 text-emerald-400 border-emerald-700/50' : 'bg-emerald-50 text-emerald-700 border-emerald-300')
                : (isDark ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-100 text-slate-600 border-slate-200')
            }`}
            title="Toggle live telemetry update simulation"
          >
            <Radio className={`w-3.5 h-3.5 ${isLiveTelemetry ? 'animate-pulse text-emerald-400' : 'text-slate-400'}`} />
            <span>{isLiveTelemetry ? 'Stream Live' : 'Stream Paused'}</span>
          </button>

          {/* Timeframe Toggle */}
          <div className={`flex p-1 rounded-none border ${isDark ? 'bg-slate-900/80 border-blue-900/50' : 'bg-slate-100 border-slate-200'}`}>
            <button
              onClick={() => setTimeRange('today')}
              className={`px-3 py-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${
                timeRange === 'today'
                  ? 'bg-amber-500 text-white shadow-md'
                  : (isDark ? 'text-blue-300/70 hover:text-white' : 'text-slate-600 hover:text-slate-900')
              }`}
            >
              Today 24h
            </button>
            <button
              onClick={() => setTimeRange('week')}
              className={`px-3 py-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${
                timeRange === 'week'
                  ? 'bg-amber-500 text-white shadow-md'
                  : (isDark ? 'text-blue-300/70 hover:text-white' : 'text-slate-600 hover:text-slate-900')
              }`}
            >
              7-Day Trend
            </button>
          </div>

          {/* Aggregated Bio-Readiness Pill */}
          <div className={`px-4 py-1.5 rounded-none border flex items-center gap-2 shadow-sm ${
            isDark 
              ? 'bg-gradient-to-r from-amber-500/20 to-emerald-500/20 border-amber-500/30 text-amber-300' 
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
            <div className="text-right">
              <span className="text-[9px] font-black uppercase tracking-widest block opacity-75">Bio-Readiness</span>
              <span className="text-xs font-black">{readinessScore}/100 • Peak State</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Metric Cards Grid (Interactive Selection) */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {/* Metric 1: Resting Heart Rate */}
          <div
            onClick={() => setSelectedMetric('rhr')}
            className={`p-5 rounded-none border cursor-pointer transition-all duration-300 relative overflow-hidden group ${
              selectedMetric === 'rhr'
                ? (isDark 
                    ? 'bg-gradient-to-br from-rose-950/40 to-slate-900 border-rose-500/80 shadow-[0_10px_25px_rgba(244,63,94,0.15)] ring-1 ring-rose-500/30' 
                    : 'bg-rose-50/50 border-rose-400 shadow-md ring-1 ring-rose-300')
                : (isDark 
                    ? 'bg-[#23324a]/80 border-blue-800/60 hover:border-blue-700 hover:bg-[#23324a]' 
                    : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white')
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-10 h-10 rounded-none flex items-center justify-center ${
                  selectedMetric === 'rhr'
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                    : (isDark ? 'bg-rose-950/50 text-rose-400 border border-rose-800/40' : 'bg-rose-100 text-rose-600')
                }`}>
                  <Heart className={`w-5 h-5 ${isLiveTelemetry ? 'animate-pulse' : ''}`} />
                </div>
                <div>
                  <span className={`text-[10px] font-black uppercase tracking-widest block ${
                    isDark ? 'text-rose-300/80' : 'text-rose-700'
                  }`}>
                    Resting Heart Rate
                  </span>
                  <span className={`text-[9px] font-bold ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                    Baseline: 62 BPM (Normal 60-100)
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {pulseDirection === 'up' && <TrendingUp className="w-3.5 h-3.5 text-rose-400" />}
                {pulseDirection === 'down' && <TrendingUp className="w-3.5 h-3.5 text-emerald-400 rotate-180" />}
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-none ${
                  isDark ? 'bg-rose-950/60 text-rose-300 border border-rose-800/50' : 'bg-rose-100 text-rose-800'
                }`}>
                  Optimal
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <span className={`text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {livePulse}
              </span>
              <span className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                BPM
              </span>
              <span className={`text-[10px] ml-auto font-medium ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                Day Range: 55 - 78
              </span>
            </div>

            <div className="flex items-center justify-between text-[10px] pt-3 border-t border-rose-500/10">
              <span className={isDark ? 'text-blue-200/70' : 'text-slate-600'}>HRV (RMSSD): <strong className="font-bold text-emerald-400">68 ms</strong></span>
              <span className="text-amber-400 font-bold flex items-center gap-1">
                Active Sparkline <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Metric 2: Sleep Architecture & Quality */}
          <div
            onClick={() => setSelectedMetric('sleep')}
            className={`p-5 rounded-none border cursor-pointer transition-all duration-300 relative overflow-hidden group ${
              selectedMetric === 'sleep'
                ? (isDark 
                    ? 'bg-gradient-to-br from-indigo-950/40 to-slate-900 border-indigo-500/80 shadow-[0_10px_25px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/30' 
                    : 'bg-indigo-50/50 border-indigo-400 shadow-md ring-1 ring-indigo-300')
                : (isDark 
                    ? 'bg-[#23324a]/80 border-blue-800/60 hover:border-blue-700 hover:bg-[#23324a]' 
                    : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white')
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-10 h-10 rounded-none flex items-center justify-center ${
                  selectedMetric === 'sleep'
                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                    : (isDark ? 'bg-indigo-950/50 text-indigo-400 border border-indigo-800/40' : 'bg-indigo-100 text-indigo-600')
                }`}>
                  <Moon className="w-5 h-5" />
                </div>
                <div>
                  <span className={`text-[10px] font-black uppercase tracking-widest block ${
                    isDark ? 'text-indigo-300/80' : 'text-indigo-700'
                  }`}>
                    Sleep Architecture
                  </span>
                  <span className={`text-[9px] font-bold ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                    Duration: 7h 38m (94% Efficiency)
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-none ${
                isDark ? 'bg-indigo-950/60 text-indigo-300 border border-indigo-800/50' : 'bg-indigo-100 text-indigo-800'
              }`}>
                Score 89/100
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <span className={`text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                89
              </span>
              <span className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>
                Quality Index
              </span>
              <span className={`text-[10px] ml-auto font-medium ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                Deep + REM: 51%
              </span>
            </div>

            <div className="flex items-center justify-between text-[10px] pt-3 border-t border-indigo-500/10">
              <span className={isDark ? 'text-blue-200/70' : 'text-slate-600'}>Recovery: <strong className="font-bold text-indigo-300">Restorative</strong></span>
              <span className="text-amber-400 font-bold flex items-center gap-1">
                Sleep Stages <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>

          {/* Metric 3: Activity & Metabolic Energy */}
          <div
            onClick={() => setSelectedMetric('activity')}
            className={`p-5 rounded-none border cursor-pointer transition-all duration-300 relative overflow-hidden group ${
              selectedMetric === 'activity'
                ? (isDark 
                    ? 'bg-gradient-to-br from-amber-950/40 to-slate-900 border-amber-500/80 shadow-[0_10px_25px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/30' 
                    : 'bg-amber-50/50 border-amber-400 shadow-md ring-1 ring-amber-300')
                : (isDark 
                    ? 'bg-[#23324a]/80 border-blue-800/60 hover:border-blue-700 hover:bg-[#23324a]' 
                    : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white')
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-10 h-10 rounded-none flex items-center justify-center ${
                  selectedMetric === 'activity'
                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30'
                    : (isDark ? 'bg-amber-950/50 text-amber-400 border border-amber-800/40' : 'bg-amber-100 text-amber-600')
                }`}>
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <span className={`text-[10px] font-black uppercase tracking-widest block ${
                    isDark ? 'text-amber-300/80' : 'text-amber-700'
                  }`}>
                    Activity & Strain
                  </span>
                  <span className={`text-[9px] font-bold ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                    Active Time: 58 mins (Goal: 45m)
                  </span>
                </div>
              </div>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-none ${
                isDark ? 'bg-amber-950/60 text-amber-300 border border-amber-800/50' : 'bg-amber-100 text-amber-800'
              }`}>
                88% of Goal
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <span className={`text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                8,840
              </span>
              <span className={`text-xs font-black uppercase tracking-widest ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
                Steps
              </span>
              <span className={`text-[10px] ml-auto font-medium ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                Active Burn: 640 kcal
              </span>
            </div>

            <div className="flex items-center justify-between text-[10px] pt-3 border-t border-amber-500/10">
              <span className={isDark ? 'text-blue-200/70' : 'text-slate-600'}>Metabolic Load: <strong className="font-bold text-amber-400">Optimal</strong></span>
              <span className="text-amber-400 font-bold flex items-center gap-1">
                Hourly Cadence <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Interactive Visualization Panel for the Selected Metric */}
        <div className={`p-6 rounded-none border transition-all duration-300 ${
          isDark ? 'bg-[#151f30]/90 border-blue-800/50' : 'bg-slate-50/80 border-slate-200'
        }`}>
          {/* Chart Header & Context */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h4 className={`text-xs font-black uppercase tracking-[0.16em] flex items-center gap-2 ${
                isDark ? 'text-blue-100' : 'text-slate-800'
              }`}>
                {selectedMetric === 'rhr' && (
                  <>
                    <Heart className="w-4 h-4 text-rose-500" />
                    Resting Heart Rate Trend & Circadian Rhythm (24-Hour Telemetry)
                  </>
                )}
                {selectedMetric === 'sleep' && (
                  <>
                    <Moon className="w-4 h-4 text-indigo-400" />
                    Sleep Architecture Breakdown & Recovery Trend
                  </>
                )}
                {selectedMetric === 'activity' && (
                  <>
                    <Activity className="w-4 h-4 text-amber-500" />
                    Hourly Step Intensity & Caloric Expenditure Breakdown
                  </>
                )}
              </h4>
              <p className={`text-[11px] font-medium mt-0.5 ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                {selectedMetric === 'rhr' && 'Continuous photoplethysmography (PPG) monitoring. Blue-shaded band indicates healthy cardiovascular baseline.'}
                {selectedMetric === 'sleep' && 'Polysomnography surrogate model calculating restorative deep phase and rapid eye movement distribution.'}
                {selectedMetric === 'activity' && 'Tri-axial accelerometer telemetry logging active duty energy, walking cadence, and rest intervals.'}
              </p>
            </div>

            {/* Micro Quick Badges */}
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-none border flex items-center gap-1.5 ${
                isDark ? 'bg-[#1b263b] text-blue-200 border-blue-700/60' : 'bg-white text-slate-700 border-slate-200 shadow-sm'
              }`}>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Valid Clinical Calibration
              </span>
            </div>
          </div>

          {/* Render Active Chart Component */}
          <div className="h-64 w-full">
            {selectedMetric === 'rhr' && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={HOURLY_HEART_RATE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="hrGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="rangeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke={isDark ? '#64748b' : '#94a3b8'} 
                    fontSize={10} 
                    fontWeight={600} 
                    tickLine={false}
                  />
                  <YAxis 
                    domain={[45, 95]} 
                    stroke={isDark ? '#64748b' : '#94a3b8'} 
                    fontSize={10} 
                    fontWeight={600} 
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#cbd5e1',
                      borderRadius: '0px',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
                      fontSize: '11px',
                      color: isDark ? '#f8fafc' : '#0f172a',
                      fontWeight: 600
                    }}
                    formatter={(value: any, name: any) => {
                      if (name === 'hr') return [`${value} BPM`, 'Resting HR'];
                      if (name === 'min') return [`${value} BPM`, 'Low Min'];
                      if (name === 'max') return [`${value} BPM`, 'Peak Exertion'];
                      return [value, name];
                    }}
                    labelFormatter={(label) => `Time: ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="max"
                    stroke="#3b82f6"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#rangeGradient)"
                    name="max"
                  />
                  <Area
                    type="monotone"
                    dataKey="hr"
                    stroke="#f43f5e"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#hrGradient)"
                    name="hr"
                    dot={{ r: 4, fill: '#f43f5e', strokeWidth: 2, stroke: isDark ? '#0f172a' : '#fff' }}
                    activeDot={{ r: 6, fill: '#fda4af', stroke: '#f43f5e', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}

            {selectedMetric === 'sleep' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full items-center">
                {/* 7-Day Sleep Duration Stacked Bar Chart */}
                <div className="md:col-span-2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SLEEP_HISTORY} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                      <XAxis dataKey="day" stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={10} fontWeight={600} tickLine={false} />
                      <YAxis domain={[0, 10]} stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={10} fontWeight={600} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? '#0f172a' : '#ffffff',
                          borderColor: isDark ? '#334155' : '#cbd5e1',
                          borderRadius: '0px',
                          fontSize: '11px',
                          color: isDark ? '#f8fafc' : '#0f172a',
                          fontWeight: 600
                        }}
                        formatter={(val: any, name: any) => [`${val} hrs`, name]}
                      />
                      <Bar dataKey="deep" name="Deep Sleep" stackId="a" fill="#6366f1" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="rem" name="REM Phase" stackId="a" fill="#8b5cf6" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="light" name="Light Sleep" stackId="a" fill="#38bdf8" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="awake" name="Awake Interruption" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Sleep Stage Architecture breakdown pill cards */}
                <div className="space-y-2.5">
                  <div className={`p-3 rounded-none border flex items-center justify-between ${
                    isDark ? 'bg-[#1b263b] border-indigo-900/60' : 'bg-white border-slate-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]"></span>
                      <span className={`text-xs font-bold ${isDark ? 'text-blue-100' : 'text-slate-800'}`}>Deep Sleep</span>
                    </div>
                    <span className="text-xs font-black text-indigo-400">1h 48m (24%)</span>
                  </div>

                  <div className={`p-3 rounded-none border flex items-center justify-between ${
                    isDark ? 'bg-[#1b263b] border-indigo-900/60' : 'bg-white border-slate-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#8b5cf6]"></span>
                      <span className={`text-xs font-bold ${isDark ? 'text-blue-100' : 'text-slate-800'}`}>REM Sleep</span>
                    </div>
                    <span className="text-xs font-black text-purple-400">1h 56m (25%)</span>
                  </div>

                  <div className={`p-3 rounded-none border flex items-center justify-between ${
                    isDark ? 'bg-[#1b263b] border-indigo-900/60' : 'bg-white border-slate-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]"></span>
                      <span className={`text-xs font-bold ${isDark ? 'text-blue-100' : 'text-slate-800'}`}>Light Sleep</span>
                    </div>
                    <span className="text-xs font-black text-sky-400">3h 30m (46%)</span>
                  </div>

                  <div className={`p-3 rounded-none border flex items-center justify-between ${
                    isDark ? 'bg-[#1b263b] border-indigo-900/60' : 'bg-white border-slate-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>
                      <span className={`text-xs font-bold ${isDark ? 'text-blue-100' : 'text-slate-800'}`}>Awake / Toss</span>
                    </div>
                    <span className="text-xs font-black text-amber-400">24m (5%)</span>
                  </div>
                </div>
              </div>
            )}

            {selectedMetric === 'activity' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={HOURLY_ACTIVITY} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} vertical={false} />
                  <XAxis dataKey="time" stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={10} fontWeight={600} tickLine={false} />
                  <YAxis stroke={isDark ? '#64748b' : '#94a3b8'} fontSize={10} fontWeight={600} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#cbd5e1',
                      borderRadius: '0px',
                      fontSize: '11px',
                      color: isDark ? '#f8fafc' : '#0f172a',
                      fontWeight: 600
                    }}
                    formatter={(val: any, name: any) => {
                      if (name === 'steps') return [`${val} steps`, 'Step Volume'];
                      if (name === 'activeCals') return [`${val} kcal`, 'Active Calories'];
                      return [val, name];
                    }}
                  />
                  <Bar dataKey="steps" fill="#f59e0b" radius={[6, 6, 0, 0]}>
                    {HOURLY_ACTIVITY.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.intensity > 50 ? '#f59e0b' : isDark ? '#d97706' : '#fbbf24'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Aggregated Secondary Telemetry Summary Chips */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-blue-900/30">
            <div className={`p-2.5 rounded-none border ${isDark ? 'bg-[#1b263b]/70 border-blue-800/40' : 'bg-white border-slate-200'}`}>
              <span className={`text-[9px] font-black uppercase tracking-wider block ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                Blood Oxygen (SpO2)
              </span>
              <span className={`text-sm font-black ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>
                98.6% <span className="text-[10px] text-emerald-400 font-bold ml-1">Optimal</span>
              </span>
            </div>

            <div className={`p-2.5 rounded-none border ${isDark ? 'bg-[#1b263b]/70 border-blue-800/40' : 'bg-white border-slate-200'}`}>
              <span className={`text-[9px] font-black uppercase tracking-wider block ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                Core Skin Temp
              </span>
              <span className={`text-sm font-black ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>
                36.6°C <span className="text-[10px] text-emerald-400 font-bold ml-1">±0.1°C Baseline</span>
              </span>
            </div>

            <div className={`p-2.5 rounded-none border ${isDark ? 'bg-[#1b263b]/70 border-blue-800/40' : 'bg-white border-slate-200'}`}>
              <span className={`text-[9px] font-black uppercase tracking-wider block ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                Cardiovascular Strain
              </span>
              <span className={`text-sm font-black ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>
                12.4 / 21 <span className="text-[10px] text-amber-400 font-bold ml-1">Moderate</span>
              </span>
            </div>

            <div className={`p-2.5 rounded-none border ${isDark ? 'bg-[#1b263b]/70 border-blue-800/40' : 'bg-white border-slate-200'}`}>
              <span className={`text-[9px] font-black uppercase tracking-wider block ${isDark ? 'text-blue-300/60' : 'text-slate-500'}`}>
                Arterial Pressure
              </span>
              <span className={`text-sm font-black ${isDark ? 'text-blue-50' : 'text-slate-800'}`}>
                118 / 78 <span className="text-[10px] text-emerald-400 font-bold ml-1">Normal</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BiometricSummaryWidget;
