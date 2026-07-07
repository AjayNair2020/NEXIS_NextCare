import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';

// API key setup from environment variable or AI Studio secrets
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface Vessel {
  id: string;
  name: string;
  type: string;
  route: string;
  lat: number;
  lng: number;
  fatigueIndex: number;
  avgHeartRate: number;
  crewSize: number;
  telemetryStatus: 'Optimal' | 'Degraded' | 'Critical' | 'Extreme Cold Alert';
  equipment: string[];
  pharmaStocks: { name: string; pct: number }[];
  rescueGadgets: string[];
  medicalStaff: string[];
  routePath: { lat: number; lng: number }[];
}

const VESSEL_DATA: Vessel[] = [
  {
    id: 'MV-NEXIS-01',
    name: 'MV NEXIS-01 (Sovereign Explorer)',
    type: 'Ultra Large Container Vessel (ULCV)',
    route: 'Shanghai ➔ Rotterdam (via Suez Canal)',
    lat: 12.18,
    lng: 51.57, // near Gulf of Aden
    fatigueIndex: 24,
    avgHeartRate: 72,
    crewSize: 28,
    telemetryStatus: 'Optimal',
    equipment: ['1x Hyperbaric Chamber', '1x Defibrillator', '1x ICU Patient Monitor', '2x Oxygen Concentrators'],
    pharmaStocks: [
      { name: 'Antibiotics', pct: 98 },
      { name: 'Emergency Meds', pct: 100 },
      { name: 'IV Fluids', pct: 92 },
      { name: 'Painkillers', pct: 85 }
    ],
    rescueGadgets: ['Heli-Basket (Active)', 'EPIRB Beacon (4x)', 'Smart Lifebuoy (8x)', 'Med-Drone (2x Ready)'],
    medicalStaff: ['Dr. Sarah Mercer (Flight Surgeon)', 'Nurse David Chen (Trauma Practitioner)'],
    routePath: [
      { lat: 31.23, lng: 121.47 }, // Shanghai
      { lat: 22.39, lng: 114.10 }, // South China Sea
      { lat: 1.35, lng: 103.81 },  // Singapore Strait
      { lat: 12.18, lng: 51.57 },  // Gulf of Aden (Current Position)
      { lat: 29.97, lng: 32.52 },  // Suez Canal
      { lat: 36.14, lng: -5.35 },  // Strait of Gibraltar
      { lat: 51.92, lng: 4.47 }    // Rotterdam
    ]
  },
  {
    id: 'MV-NEXIS-02',
    name: 'MV NEXIS-02 (Pacific Aegis)',
    type: 'LNG Supertanker',
    route: 'Tokyo ➔ Los Angeles',
    lat: 34.05,
    lng: -150.24, // mid-Pacific
    fatigueIndex: 48,
    avgHeartRate: 78,
    crewSize: 22,
    telemetryStatus: 'Degraded',
    equipment: ['1x Defibrillator', '1x Portable Ventilator', '2x Trauma Resuscitation Kits'],
    pharmaStocks: [
      { name: 'Antibiotics', pct: 60 },
      { name: 'Emergency Meds', pct: 80 },
      { name: 'IV Fluids', pct: 75 },
      { name: 'Painkillers', pct: 40 }
    ],
    rescueGadgets: ['Heli-Basket (Standby)', 'EPIRB Beacon (2x)', 'Smart Lifebuoy (4x)', 'Med-Drone (1x Ready)'],
    medicalStaff: ['Chief Officer Marcus Vance (Paramedic Specialist)'],
    routePath: [
      { lat: 35.67, lng: 139.65 }, // Tokyo
      { lat: 38.00, lng: 160.00 }, // North Pacific
      { lat: 34.05, lng: -150.24 }, // Current Position
      { lat: 34.05, lng: -118.24 } // Los Angeles
    ]
  },
  {
    id: 'MV-NEXIS-03',
    name: 'MV NEXIS-03 (Atlantic Savior)',
    type: 'Oil Rig Support Unit',
    route: 'Houston ➔ Aberdeen',
    lat: 28.52,
    lng: -89.43, // Gulf of Mexico
    fatigueIndex: 15,
    avgHeartRate: 69,
    crewSize: 18,
    telemetryStatus: 'Optimal',
    equipment: ['1x Advanced Cardiac Life Support', '2x Defibrillators', '1x Decompression Chamber'],
    pharmaStocks: [
      { name: 'Antibiotics', pct: 95 },
      { name: 'Emergency Meds', pct: 90 },
      { name: 'IV Fluids', pct: 100 },
      { name: 'Painkillers', pct: 95 }
    ],
    rescueGadgets: ['Heli-Basket (Active)', 'EPIRB Beacon (6x)', 'Smart Lifebuoy (12x)', 'Med-Drone (4x Ready)'],
    medicalStaff: ['Dr. Liam Vance (Emergency Medicine Specialist)', 'Nurse Amanda Ross (Critical Care Specialist)'],
    routePath: [
      { lat: 29.76, lng: -95.36 }, // Houston
      { lat: 28.52, lng: -89.43 }, // Gulf of Mexico (Current Position)
      { lat: 25.00, lng: -75.00 }, // Atlantic Ocean
      { lat: 45.00, lng: -40.00 }, // North Atlantic Crossing
      { lat: 57.14, lng: -2.09 }   // Aberdeen
    ]
  },
  {
    id: 'MV-NEXIS-04',
    name: 'MV NEXIS-04 (Arctic Guardian)',
    type: 'Polar Research & Rescue Vessel',
    route: 'Cape Town ➔ Antarctic Base',
    lat: -54.28,
    lng: 36.50, // South Atlantic / Antarctic border
    fatigueIndex: 62,
    avgHeartRate: 81,
    crewSize: 34,
    telemetryStatus: 'Extreme Cold Alert',
    equipment: ['1x Hypothermia Recovery Pod', '1x Portable X-Ray', '2x Automated External Defibrillator'],
    pharmaStocks: [
      { name: 'Antibiotics', pct: 82 },
      { name: 'Emergency Meds', pct: 88 },
      { name: 'IV Fluids', pct: 60 },
      { name: 'Painkillers', pct: 70 }
    ],
    rescueGadgets: ['Heli-Basket (Restricted)', 'EPIRB Beacon (8x)', 'Smart Lifebuoy (6x)', 'Med-Drone (Disabled Cold)'],
    medicalStaff: ['Dr. Elena Rostov (Polar Health & Wilderness Specialist)'],
    routePath: [
      { lat: -33.92, lng: 18.42 }, // Cape Town
      { lat: -45.00, lng: 25.00 }, // Southern Ocean Passage
      { lat: -54.28, lng: 36.50 }, // South Atlantic (Current Position)
      { lat: -75.00, lng: -0.01 }   // Antarctic Base
    ]
  }
];

interface GoogleMaritimeMapProps {
  isDarkMode?: boolean;
}

const GoogleMaritimeMap: React.FC<GoogleMaritimeMapProps> = ({ isDarkMode }) => {
  const [selectedVesselId, setSelectedVesselId] = useState<string>('MV-NEXIS-01');
  const [mapMode, setMapMode] = useState<'google' | 'leaflet'>(hasValidKey ? 'google' : 'leaflet');
  const [showRoutes, setShowRoutes] = useState<boolean>(true);
  
  // Ref for Leaflet Map
  const leafletMapRef = useRef<HTMLDivElement>(null);
  const leafletMapInstance = useRef<any>(null);
  const leafletMarkersRef = useRef<any[]>([]);
  const leafletPolylinesRef = useRef<any[]>([]);

  const selectedVessel = VESSEL_DATA.find(v => v.id === selectedVesselId) || VESSEL_DATA[0];

  // Initialize and update Leaflet Map
  useEffect(() => {
    if (mapMode === 'leaflet' && leafletMapRef.current) {
      const L = (window as any).L;
      if (!L) return;

      // Clean up previous instance
      if (leafletMapInstance.current) {
        leafletMapInstance.current.remove();
        leafletMapInstance.current = null;
      }

      // Create new map
      leafletMapInstance.current = L.map(leafletMapRef.current, {
        zoomControl: true,
        attributionControl: true,
      }).setView([selectedVessel.lat, selectedVessel.lng], 3);

      // Choose map style based on dark mode
      const tileUrl = isDarkMode
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

      L.tileLayer(tileUrl, {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        maxZoom: 18,
      }).addTo(leafletMapInstance.current);

      // Add Markers
      leafletMarkersRef.current = [];
      VESSEL_DATA.forEach(v => {
        const isSelected = v.id === selectedVesselId;
        const markerColor = isSelected ? '#3b82f6' : '#64748b';
        
        // Custom SVG pulse marker icon
        const iconHtml = `
          <div class="relative flex items-center justify-center">
            <span class="animate-ping absolute inline-flex h-8 w-8 rounded-full opacity-40" style="background-color: ${markerColor}"></span>
            <div class="relative rounded-full h-4.5 w-4.5 flex items-center justify-center border-2 border-white shadow-md text-[8px] font-black text-white" style="background-color: ${markerColor}">
              🚢
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-vessel-marker',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const marker = L.marker([v.lat, v.lng], { icon: customIcon })
          .addTo(leafletMapInstance.current)
          .bindPopup(`
            <div class="p-1 font-sans">
              <p class="font-black text-xs text-slate-800 uppercase tracking-wide">${v.name}</p>
              <p class="text-[10px] text-slate-500 font-medium">${v.type}</p>
              <div class="mt-2 border-t pt-1 flex justify-between gap-4 text-[10px]">
                <span><strong>Avg HR:</strong> ${v.avgHeartRate} bpm</span>
                <span><strong>Fatigue:</strong> ${v.fatigueIndex}%</span>
              </div>
            </div>
          `);

        marker.on('click', () => {
          setSelectedVesselId(v.id);
        });

        leafletMarkersRef.current.push(marker);
      });

      // Add Routes
      if (showRoutes) {
        leafletPolylinesRef.current = [];
        VESSEL_DATA.forEach(v => {
          const isSelected = v.id === selectedVesselId;
          const routeColor = isSelected ? '#3b82f6' : '#94a3b8';
          const routeWeight = isSelected ? 4 : 1.5;
          const routeOpacity = isSelected ? 0.85 : 0.4;
          
          const coords = v.routePath.map(pt => [pt.lat, pt.lng]);
          
          // Draw standard polyline
          const polyline = L.polyline(coords, {
            color: routeColor,
            weight: routeWeight,
            opacity: routeOpacity,
            dashArray: isSelected ? '0' : '4, 4'
          }).addTo(leafletMapInstance.current);

          leafletPolylinesRef.current.push(polyline);
        });
      }

      // Adjust view
      leafletMapInstance.current.panTo([selectedVessel.lat, selectedVessel.lng]);
    }

    return () => {
      if (leafletMapInstance.current) {
        leafletMapInstance.current.remove();
        leafletMapInstance.current = null;
      }
    };
  }, [mapMode, selectedVesselId, showRoutes, isDarkMode]);

  // Handle map centering on selected vessel
  useEffect(() => {
    if (mapMode === 'leaflet' && leafletMapInstance.current) {
      leafletMapInstance.current.panTo([selectedVessel.lat, selectedVessel.lng]);
    }
  }, [selectedVesselId, mapMode]);

  const handleVesselSelect = (id: string) => {
    setSelectedVesselId(id);
  };

  return (
    <div id="nexus_maritime_map_section" className={`rounded-[2.5rem] border overflow-hidden p-8 transition-all duration-500 ${isDarkMode ? 'bg-[#1e2a3f] border-blue-800' : 'bg-white border-slate-100 shadow-sm'}`}>
      
      {/* Header and Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${isDarkMode ? 'bg-blue-500/20 text-blue-400 border border-blue-500/10' : 'bg-blue-50 text-blue-600'}`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h2a2.5 2.5 0 002.5-2.5V14a2 2 0 012-2h.055M11 20.055V18a2 2 0 012-2h.5a2.5 2.5 0 002.5-2.5v-.5a2 2 0 012-2h2.055" />
              </svg>
            </div>
            <div>
              <h3 className={`text-xl font-bold transition-colors ${isDarkMode ? 'text-blue-50' : 'text-slate-800'}`}>
                NEXIS: Global Maritime Fleet Telemetry
              </h3>
              <p className={`text-xs font-medium mt-0.5 ${isDarkMode ? 'text-blue-300/40' : 'text-slate-500'}`}>
                Satellite tracking of deep-sea crews, routes, and vessel health assets
              </p>
            </div>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Toggle Shipping Routes */}
          <button
            onClick={() => setShowRoutes(!showRoutes)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
              showRoutes
                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/10'
                : isDarkMode
                ? 'bg-blue-950/20 text-blue-300 border-blue-800/50 hover:bg-blue-900/30'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {showRoutes ? '✓ Route Lanes Visible' : 'Route Lanes Hidden'}
          </button>

          {/* Map Technology Switch */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-200/20 shadow-inner">
            <button
              onClick={() => {
                if (hasValidKey) {
                  setMapMode('google');
                } else {
                  setMapMode('google'); // Will trigger setup splash properly
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                mapMode === 'google'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Google Maps
            </button>
            <button
              onClick={() => setMapMode('leaflet')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                mapMode === 'leaflet'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Vector Mode (Simulation)
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Selector, Map, and Tag Summaries */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Vessel Selector and Summary Card Sidebar */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          
          {/* Vessel Quick Selectors */}
          <div className="flex flex-col gap-2.5">
            <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-blue-400/70' : 'text-slate-400'}`}>
              Select Tracked Fleet Vessel ID
            </span>
            <div className="grid grid-cols-2 gap-2">
              {VESSEL_DATA.map(v => (
                <button
                  key={v.id}
                  onClick={() => handleVesselSelect(v.id)}
                  className={`p-3.5 rounded-2xl text-left border transition-all flex flex-col gap-1 ${
                    selectedVesselId === v.id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xl shadow-blue-500/10'
                      : isDarkMode
                      ? 'bg-[#182235] border-blue-900/50 text-blue-100 hover:bg-blue-950/20'
                      : 'bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100/50'
                  }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-90">{v.id}</span>
                  <span className="text-[9px] font-bold truncate opacity-75">{v.name.split(' (')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Active Vessel Summary Tags (Crew Health, Medical equipment, Pharma stocks, Rescue gadgets, medical staff) */}
          <div className={`p-6 rounded-3xl border transition-all duration-300 flex-1 flex flex-col gap-5 ${isDarkMode ? 'bg-[#162030] border-blue-900/30' : 'bg-slate-50/50 border-slate-100'}`}>
            
            {/* Vessel Information */}
            <div>
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-500">
                  {selectedVessel.type}
                </span>
                <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg ${
                  selectedVessel.telemetryStatus === 'Optimal' 
                    ? 'bg-emerald-500/10 text-emerald-500' 
                    : selectedVessel.telemetryStatus === 'Degraded'
                    ? 'bg-amber-500/10 text-amber-500'
                    : 'bg-rose-500/10 text-rose-500'
                }`}>
                  📡 Telemetry: {selectedVessel.telemetryStatus}
                </span>
              </div>
              <h4 className={`text-base font-black mt-2.5 ${isDarkMode ? 'text-blue-50' : 'text-slate-800'}`}>
                {selectedVessel.name}
              </h4>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
                Route: <span className="text-blue-500 font-black">{selectedVessel.route}</span>
              </p>
            </div>

            {/* Crew Health KPIs */}
            <div className="border-t pt-4 dark:border-blue-900/30 border-slate-100">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Crew Health KPIs</h5>
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-2xl ${isDarkMode ? 'bg-blue-950/20' : 'bg-white border border-slate-100'}`}>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Fatigue Index</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className={`text-lg font-black ${selectedVessel.fatigueIndex > 50 ? 'text-rose-500' : 'text-slate-800 dark:text-blue-50'}`}>
                      {selectedVessel.fatigueIndex}%
                    </span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase">
                      {selectedVessel.fatigueIndex > 50 ? 'HIGH' : 'LOW'}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-2xl ${isDarkMode ? 'bg-blue-950/20' : 'bg-white border border-slate-100'}`}>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Avg Heart Rate</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-lg font-black text-slate-800 dark:text-blue-50">
                      {selectedVessel.avgHeartRate}
                    </span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase">BPM</span>
                  </div>
                </div>
              </div>
            </div>

            {/* On-Board Medical Staff */}
            <div className="border-t pt-4 dark:border-blue-900/30 border-slate-100">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3.5">On-board Medical Staff</h5>
              <div className="flex flex-col gap-2">
                {selectedVessel.medicalStaff.map((staff, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center text-[10px] font-black">
                      ⚕
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 dark:text-blue-100 truncate">{staff}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Map Stage Panel (Real Google Map / Leaflet Map Container) */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="relative rounded-[2rem] overflow-hidden border dark:border-blue-900/40 border-slate-100 h-[480px] w-full bg-slate-100 dark:bg-[#1a2333] shadow-lg">
            
            {/* Real Google Maps Interface */}
            {mapMode === 'google' && (
              <>
                {!hasValidKey ? (
                  // Elegant inline Google Maps API Key Setup Splash Screen (Strictly following Skill rule 1C)
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-900 text-white z-10 font-sans">
                    <div className="max-w-md bg-slate-800/80 backdrop-blur-md p-8 rounded-3xl border border-blue-500/20 shadow-2xl">
                      <div className="w-16 h-16 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-3xl">
                        🗺️
                      </div>
                      <h2 className="text-lg font-black uppercase tracking-wider text-blue-400 mb-3">Google Maps API Key Required</h2>
                      <p className="text-xs text-slate-300 font-semibold mb-6 leading-relaxed">
                        To enable real-time advanced marine tracking, shipping lanes layers, and satellite overlays, configure your Google Maps API Key.
                      </p>
                      
                      <div className="text-left bg-slate-950/60 p-4.5 rounded-2xl border border-slate-800/80 mb-6 text-[11px] leading-relaxed font-mono">
                        <p className="mb-2 font-sans font-black text-blue-300 uppercase tracking-wider">Instructions:</p>
                        <p className="mb-1.5"><strong>1.</strong> <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Get an API Key</a></p>
                        <p className="mb-1.5"><strong>2.</strong> Add key as secret in AI Studio:</p>
                        <ul className="list-disc list-inside pl-1 text-slate-400 space-y-1">
                          <li>Click <strong>Settings</strong> (⚙️ top-right)</li>
                          <li>Open <strong>Secrets</strong> panel</li>
                          <li>Name: <code className="text-white">GOOGLE_MAPS_PLATFORM_KEY</code></li>
                          <li>Value: <code className="text-white">AIzaSy...</code></li>
                        </ul>
                      </div>
                      
                      <div className="flex gap-3 justify-center">
                        <button
                          onClick={() => setMapMode('leaflet')}
                          className="px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-blue-600 hover:bg-blue-500 text-white shadow-lg transition-colors"
                        >
                          Launch Simulated Live Vector Map
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // REAL Google Maps component using @vis.gl/react-google-maps
                  <APIProvider apiKey={API_KEY} version="weekly">
                    <Map
                      defaultCenter={{ lat: selectedVessel.lat, lng: selectedVessel.lng }}
                      defaultZoom={3}
                      mapId="DEMO_MAP_ID"
                      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                      style={{ width: '100%', height: '100%' }}
                    >
                      {VESSEL_DATA.map(v => (
                        <AdvancedMarker
                          key={v.id}
                          position={{ lat: v.lat, lng: v.lng }}
                          title={v.name}
                          onClick={() => setSelectedVesselId(v.id)}
                        >
                          <Pin 
                            background={selectedVesselId === v.id ? "#3b82f6" : "#64748b"} 
                            glyphColor="#fff" 
                            scale={selectedVesselId === v.id ? 1.3 : 1.0}
                          />
                        </AdvancedMarker>
                      ))}
                    </Map>
                  </APIProvider>
                )}
              </>
            )}

            {/* Simulated Map Container (Leaflet Mode) */}
            {mapMode === 'leaflet' && (
              <div ref={leafletMapRef} className="w-full h-full z-0" />
            )}

            {/* Quick Map Legend Overlay */}
            <div className="absolute bottom-4 left-4 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border dark:border-blue-800/40 border-slate-100 flex items-center gap-3.5 shadow-md">
              <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-blue-300/70">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
                Active Vessel
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-blue-300/70">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block"></span>
                Other Fleet
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-blue-300/70">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-blue-500 inline-block"></span>
                Maritime Lane
              </div>
            </div>

          </div>

          {/* Dynamic Technical Data Bento: Medical Equipment, Pharma Stocks, Rescue Gadgets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Medical Equipment Data Summary Tags */}
            <div className={`p-6 rounded-3xl border transition-all duration-300 ${isDarkMode ? 'bg-[#182337] border-blue-900/20' : 'bg-slate-50/50 border-slate-100'}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-base">🚑</span>
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Medical Equipment</h5>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedVessel.equipment.map((equip, idx) => (
                  <span
                    key={idx}
                    className={`px-3 py-1.5 rounded-xl text-[9px] font-bold tracking-wide ${
                      isDarkMode
                        ? 'bg-blue-500/10 text-blue-300 border border-blue-500/10'
                        : 'bg-white text-slate-700 border border-slate-100 shadow-sm'
                    }`}
                  >
                    {equip}
                  </span>
                ))}
              </div>
            </div>

            {/* Pharma Stocks Summary Tags */}
            <div className={`p-6 rounded-3xl border transition-all duration-300 ${isDarkMode ? 'bg-[#182337] border-blue-900/20' : 'bg-slate-50/50 border-slate-100'}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-base">💊</span>
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pharma Stocks</h5>
              </div>
              <div className="flex flex-col gap-3">
                {selectedVessel.pharmaStocks.map((pharma, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-[9px] font-bold uppercase tracking-wider">
                      <span className="text-slate-600 dark:text-blue-200">{pharma.name}</span>
                      <span className={pharma.pct < 50 ? 'text-rose-500 font-black' : 'text-emerald-500 font-black'}>
                        {pharma.pct}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          pharma.pct < 50 ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${pharma.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rescue Gadgets Summary Tags */}
            <div className={`p-6 rounded-3xl border transition-all duration-300 ${isDarkMode ? 'bg-[#182337] border-blue-900/20' : 'bg-slate-50/50 border-slate-100'}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-base">🚁</span>
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rescue Gadgets</h5>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedVessel.rescueGadgets.map((gadget, idx) => {
                  const isReady = gadget.includes('Active') || gadget.includes('Ready');
                  return (
                    <span
                      key={idx}
                      className={`px-3 py-1.5 rounded-xl text-[9px] font-bold tracking-wide border ${
                        isReady
                          ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/10'
                          : isDarkMode
                          ? 'bg-rose-500/5 text-rose-400 border-rose-500/10'
                          : 'bg-rose-50 text-rose-600 border-rose-100'
                      }`}
                    >
                      {gadget}
                    </span>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default GoogleMaritimeMap;
