import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  ColorScheme,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  MOCK_DOCTORS,
  MOCK_FACILITIES,
  MOCK_INCIDENTS,
  MOCK_PATIENTS,
  MOCK_SERVICE_AREAS,
  MOCK_TRANSPORTS,
  SUPER_ADMIN_EMAIL,
} from '../constants';
import { User } from '../types';
import {
  GMP_ATTRIBUTION_ID,
  GMP_DEFAULT_MAP_ID,
  MARITIME_VESSEL_COORDINATES,
  TELEMEDICINE_VESSEL_PINS,
  hasValidGoogleMapsKey,
  isSuperAdminAuthorized,
} from '../utils/mapsConfig';
import { EnsureMapsProvider, MapsKeyMissingSplash } from './MapsProviderWrapper';

interface MapPinEntry {
  id: string;
  position: { lat: number; lng: number };
  title: string;
  subtitle: string;
  meta: string;
  color: string;
}

interface PanelMapPreset {
  title: string;
  subtitle: string;
  center: { lat: number; lng: number };
  zoom: number;
  pins: MapPinEntry[];
  polylines?: Array<{ path: { lat: number; lng: number }[]; color: string }>;
  circles?: Array<{ center: { lat: number; lng: number }; radius: number; color: string }>;
}

function getPresetForPanel(panelId: string): PanelMapPreset {
  const facilityPins: MapPinEntry[] = MOCK_FACILITIES.map((f) => ({
    id: `fac-${f.id}`,
    position: { lat: f.lat, lng: f.lng },
    title: f.name,
    subtitle: `${f.type.toUpperCase()} • ${f.status}`,
    meta: `Capacity: ${f.capacity}`,
    color: f.type === 'hospital' ? '#3b82f6' : f.type === 'pharmacy' ? '#06b6d4' : '#f59e0b',
  }));

  const incidentPins: MapPinEntry[] = MOCK_INCIDENTS.map((i) => ({
    id: `inc-${i.id}`,
    position: { lat: i.lat, lng: i.lng },
    title: i.type,
    subtitle: `${i.severity.toUpperCase()} • ${i.cases} cases`,
    meta: i.description,
    color: i.severity === 'critical' ? '#991b1b' : i.severity === 'high' ? '#ef4444' : '#f59e0b',
  }));

  const vesselPins: MapPinEntry[] = MARITIME_VESSEL_COORDINATES.map((v) => ({
    id: `ves-${v.id}`,
    position: { lat: v.lat, lng: v.lng },
    title: v.name,
    subtitle: v.type,
    meta: `${v.route} • ${v.telemetryStatus}`,
    color: v.telemetryStatus === 'Optimal' ? '#10b981' : v.telemetryStatus === 'Degraded' ? '#f59e0b' : '#ef4444',
  }));

  const telePins: MapPinEntry[] = TELEMEDICINE_VESSEL_PINS.map((tp) => ({
    id: tp.id,
    position: tp.position,
    title: `${tp.patient} (${tp.vessel})`,
    subtitle: `${tp.priority.toUpperCase()} TELE-TRIAGE`,
    meta: tp.coordText,
    color: tp.priority === 'Critical' ? '#ef4444' : tp.priority === 'Urgent' ? '#f59e0b' : '#3b82f6',
  }));

  const doctorPins: MapPinEntry[] = MOCK_DOCTORS.map((d) => ({
    id: `doc-${d.id}`,
    position: { lat: d.location.lat, lng: d.location.lng },
    title: d.name,
    subtitle: d.specialty,
    meta: `Facility Hub: ${d.facilityId || 'Regional Center'}`,
    color: '#10b981',
  }));

  const transportPins: MapPinEntry[] = MOCK_TRANSPORTS.map((t) => ({
    id: `tr-${t.id}`,
    position: { lat: t.lat, lng: t.lng },
    title: `${t.plate} (${t.type})`,
    subtitle: `Status: ${t.status.toUpperCase()}`,
    meta: t.currentPayload || 'Operational Ready',
    color: t.status === 'en-route' ? '#3b82f6' : t.status === 'available' ? '#10b981' : '#64748b',
  }));

  const patientPins: MapPinEntry[] = MOCK_PATIENTS.map((p) => ({
    id: `pat-${p.id}`,
    position: { lat: p.lat, lng: p.lng },
    title: p.fullName,
    subtitle: `${p.bloodType} • ${p.medicalHistory}`,
    meta: p.address,
    color: '#2563eb',
  }));

  const areaCircles = MOCK_SERVICE_AREAS.map((a) => ({
    center: { lat: a.lat, lng: a.lng },
    radius: a.radius,
    color: a.efficiencyScore >= 90 ? '#10b981' : a.efficiencyScore >= 75 ? '#f59e0b' : '#ef4444',
  }));

  switch (panelId) {
    case 'marineCare':
      return {
        title: 'Maritime Seafarer Wellness Fleet Map',
        subtitle: 'Global vessel bio-wellness & sea-lane medical coverage',
        center: { lat: 18.0, lng: 25.0 },
        zoom: 2,
        pins: vesselPins,
        polylines: MARITIME_VESSEL_COORDINATES.map((v) => ({
          path: v.routePath,
          color: v.telemetryStatus === 'Optimal' ? '#3b82f6' : '#f59e0b',
        })),
      };
    case 'teleMedicine':
      return {
        title: 'Offshore TeleMedicine Triage Coordinates',
        subtitle: 'Live maritime patient coordinates & shore doctor relays',
        center: { lat: 20.0, lng: 120.0 },
        zoom: 3,
        pins: [...telePins, ...doctorPins],
      };
    case 'healthCertificate':
    case 'phyCheckCert':
    case 'phygitalCert':
    case 'labTestReport':
      return {
        title: 'STCW Port Verification & Phygital Fleet Map',
        subtitle: 'Authenticated clinic nodes & sea vessels under sovereign certification',
        center: { lat: 24.0, lng: 10.0 },
        zoom: 2,
        pins: [...vesselPins, ...facilityPins],
      };
    case 'assistant':
      return {
        title: 'Clinical Copilot Dispatch & Triage Map',
        subtitle: 'Nearby facilities, emergency physicians, and active patients',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 12,
        pins: [...facilityPins, ...doctorPins, ...patientPins],
      };
    case 'taxonomy':
      return {
        title: 'Epidemiological Causal Cluster Map',
        subtitle: 'Active outbreak vectors correlated to regional clinical hubs',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 13,
        pins: [...incidentPins, ...facilityPins],
      };
    case 'preventiveHealth':
      return {
        title: 'Preventive Screening & Outreach Zones',
        subtitle: 'Service efficiency rings, mobile units, and screening centers',
        center: { lat: 37.768, lng: -122.425 },
        zoom: 12,
        pins: [...facilityPins, ...transportPins],
        circles: areaCircles,
      };
    case 'profile':
      return {
        title: 'Biometric EHR Care Network Map',
        subtitle: 'Patient home coordinates, primary doctors, and assigned clinics',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 13,
        pins: [...patientPins, ...doctorPins, ...facilityPins.slice(0, 3)],
      };
    case 'orcHita':
    case 'healthGovernance':
      return {
        title: 'ORC.HITA Sovereign Governance Nodes',
        subtitle: 'Compliance verification boundaries & audited facility hubs',
        center: { lat: 37.768, lng: -122.425 },
        zoom: 12,
        pins: facilityPins,
        circles: areaCircles,
      };
    case 'agenticPlm':
      return {
        title: 'Agentic PLM Clinical Deployment Map',
        subtitle: 'Device lifecycle hubs & active cold-chain transport telemetry',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 12,
        pins: [...facilityPins, ...transportPins],
      };
    case 'agenticAssets':
      return {
        title: 'Sovereign SAM / HAM Asset Geography',
        subtitle: 'Regional GIS edge clusters, facilities, and mobile hardware units',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 12,
        pins: [...facilityPins, ...transportPins],
        circles: areaCircles,
      };
    case 'priceModel':
      return {
        title: 'Regional Tier & Service Coverage Map',
        subtitle: 'District efficiency rings and health infrastructure allocation',
        center: { lat: 37.768, lng: -122.425 },
        zoom: 12,
        pins: facilityPins,
        circles: areaCircles,
      };
    case 'rbac':
      return {
        title: 'RBAC Access Perimeter & Sector Boundaries',
        subtitle: 'Facility endpoints, clinician locations, and zone coverage',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 12,
        pins: [...facilityPins, ...doctorPins],
        circles: areaCircles,
      };
    case 'safety':
      return {
        title: 'AI Safety & SIEM Threat Spatial Monitor',
        subtitle: 'Cluster edge nodes, active health incidents, and response hubs',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 12,
        pins: [...incidentPins, ...facilityPins],
        circles: areaCircles,
      };
    case 'rightPanel':
    default:
      return {
        title: 'Global Spatial Telemetry',
        subtitle: 'Live regional facilities & emergency clusters',
        center: { lat: 37.7749, lng: -122.4194 },
        zoom: 12,
        pins: [...facilityPins, ...incidentPins],
      };
  }
}

type DisposableOverlay = { setMap: (m: unknown) => void };

const CameraAndGeometryController: React.FC<{
  panelId: string;
  center: { lat: number; lng: number };
  zoom: number;
  polylines?: Array<{ path: { lat: number; lng: number }[]; color: string }>;
  circles?: Array<{ center: { lat: number; lng: number }; radius: number; color: string }>;
}> = ({ panelId, center, zoom, polylines, circles }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const linesRef = useRef<DisposableOverlay[]>([]);
  const circlesRef = useRef<DisposableOverlay[]>([]);

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
    map.setZoom(zoom);
  }, [map, panelId, center.lat, center.lng, zoom]);

  useEffect(() => {
    linesRef.current.forEach((l) => l.setMap(null));
    linesRef.current = [];
    circlesRef.current.forEach((c) => c.setMap(null));
    circlesRef.current = [];

    if (!map || !mapsLib) return;

    const createdLines = (polylines || []).map(
      (pl) =>
        new mapsLib.Polyline({
          path: pl.path,
          geodesic: true,
          strokeColor: pl.color,
          strokeOpacity: 0.75,
          strokeWeight: 2.5,
          map,
        })
    );

    const createdCircles = (circles || []).map(
      (ci) =>
        new mapsLib.Circle({
          center: ci.center,
          radius: ci.radius,
          strokeColor: ci.color,
          strokeOpacity: 0.75,
          strokeWeight: 1.5,
          fillColor: ci.color,
          fillOpacity: 0.14,
          map,
        })
    );

    linesRef.current = createdLines;
    circlesRef.current = createdCircles;

    return () => {
      createdLines.forEach((l) => l.setMap(null));
      createdCircles.forEach((c) => c.setMap(null));
    };
  }, [map, mapsLib, polylines, circles]);

  return null;
};

const PinItem: React.FC<{
  pin: MapPinEntry;
  isOpen: boolean;
  onSelect: () => void;
  onClose: () => void;
}> = ({ pin, isOpen, onSelect, onClose }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker ref={markerRef} position={pin.position} title={pin.title} onClick={onSelect}>
        <Pin background={pin.color} borderColor="#ffffff" glyphColor="#ffffff" scale={0.95} />
      </AdvancedMarker>
      {isOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="p-1 font-sans text-slate-800 max-w-[210px]">
            <p className="font-black text-xs">{pin.title}</p>
            <p className="text-[10px] font-bold text-blue-600 uppercase mt-0.5">{pin.subtitle}</p>
            <p className="text-[10px] text-slate-500 mt-1">{pin.meta}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface SuperAdminGoogleMapProps {
  panelId: string;
  user: User;
  isDarkMode?: boolean;
  compact?: boolean;
}

const SuperAdminGoogleMap: React.FC<SuperAdminGoogleMapProps> = ({
  panelId,
  user,
  isDarkMode,
  compact = false,
}) => {
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid' | 'terrain'>('roadmap');
  const [isExpanded, setIsExpanded] = useState(true);
  const [openPinId, setOpenPinId] = useState<string | null>(null);

  const preset = useMemo(() => getPresetForPanel(panelId), [panelId]);
  const validKey = hasValidGoogleMapsKey();
  const isSuperAdmin = isSuperAdminAuthorized(user?.email, user?.role);

  useEffect(() => {
    setOpenPinId(null);
  }, [panelId]);

  if (compact) {
    return (
      <section
        className={`p-4 rounded-none border transition-all duration-300 ${
          isDarkMode
            ? 'bg-[#23324a] border-blue-800 shadow-lg'
            : 'bg-slate-50 border-slate-100 shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h3
              className={`text-[10px] font-black uppercase tracking-[0.18em] truncate ${
                isDarkMode ? 'text-blue-200' : 'text-slate-600'
              }`}
            >
              Google Map Live
            </h3>
            <p className="text-[9px] font-bold text-amber-500 truncate">{SUPER_ADMIN_EMAIL}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className={`px-2 py-1 rounded-none text-[9px] font-black uppercase border transition-colors ${
              isDarkMode
                ? 'border-blue-700 text-blue-200 hover:bg-blue-900/40'
                : 'border-slate-200 text-slate-600 hover:bg-white'
            }`}
          >
            {isExpanded ? 'Hide' : 'Show'}
          </button>
        </div>

        {isExpanded && (
          <div className="w-full h-[190px] rounded-none overflow-hidden border border-slate-200/30 relative">
            {!validKey ? (
              <MapsKeyMissingSplash compact title="Google Maps Key Missing" />
            ) : (
              <EnsureMapsProvider>
                <GoogleMap
                  id={`nexis-superadmin-map-${panelId}`}
                  defaultCenter={preset.center}
                  defaultZoom={preset.zoom}
                  mapId={GMP_DEFAULT_MAP_ID}
                  mapTypeId={mapType}
                  colorScheme={isDarkMode ? ColorScheme.DARK : ColorScheme.LIGHT}
                  gestureHandling="cooperative"
                  disableDefaultUI={true}
                  internalUsageAttributionIds={[GMP_ATTRIBUTION_ID]}
                  style={{ width: '100%', height: '100%' }}
                >
                  <CameraAndGeometryController
                    panelId={panelId}
                    center={preset.center}
                    zoom={preset.zoom}
                    polylines={preset.polylines}
                    circles={preset.circles}
                  />
                  {preset.pins.map((pin) => (
                    <PinItem
                      key={pin.id}
                      pin={pin}
                      isOpen={openPinId === pin.id}
                      onSelect={() => setOpenPinId(pin.id)}
                      onClose={() => setOpenPinId(null)}
                    />
                  ))}
                </GoogleMap>
              </EnsureMapsProvider>
            )}
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      className={`mt-8 rounded-none border overflow-hidden transition-all duration-500 ${
        isDarkMode
          ? 'bg-[#1e2a3f] border-blue-800 shadow-[0_20px_50px_rgba(0,0,0,0.25)]'
          : 'bg-white border-slate-100 shadow-sm'
      }`}
    >
      <div
        className={`px-7 py-5 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          isDarkMode ? 'border-blue-800/70' : 'border-slate-100'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-10 h-10 rounded-none flex items-center justify-center shrink-0 ${
              isDarkMode
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20'
                : 'bg-blue-50 text-blue-600'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`text-base font-black ${isDarkMode ? 'text-blue-50' : 'text-slate-800'}`}>
                {preset.title}
              </h3>
              <span className="px-2.5 py-0.5 rounded-none text-[9px] font-black uppercase tracking-widest bg-amber-500/15 text-amber-500 border border-amber-500/25">
                {isSuperAdmin ? 'Super Admin Google Maps' : 'Super Admin Account'}: {SUPER_ADMIN_EMAIL}
              </span>
            </div>
            <p className={`text-xs font-medium mt-0.5 ${isDarkMode ? 'text-blue-300/60' : 'text-slate-500'}`}>
              {preset.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['roadmap', 'satellite', 'hybrid', 'terrain'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setMapType(t)}
              className={`px-3 py-1.5 rounded-none text-[10px] font-black uppercase tracking-wider border transition-all ${
                mapType === t
                  ? 'bg-blue-600 text-white border-blue-600'
                  : isDarkMode
                  ? 'bg-slate-900/60 text-slate-300 border-slate-700 hover:text-white'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className={`px-3 py-1.5 rounded-none text-[10px] font-black uppercase tracking-wider border transition-all ${
              isDarkMode
                ? 'border-blue-700 text-blue-200 hover:bg-blue-900/40'
                : 'border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-5">
          <div className="w-full h-[340px] rounded-none overflow-hidden border border-slate-200/40 relative">
            {!validKey ? (
              <MapsKeyMissingSplash />
            ) : (
              <EnsureMapsProvider>
                <GoogleMap
                  id={`nexis-superadmin-map-${panelId}`}
                  defaultCenter={preset.center}
                  defaultZoom={preset.zoom}
                  mapId={GMP_DEFAULT_MAP_ID}
                  mapTypeId={mapType}
                  colorScheme={isDarkMode ? ColorScheme.DARK : ColorScheme.LIGHT}
                  gestureHandling="cooperative"
                  disableDefaultUI={false}
                  internalUsageAttributionIds={[GMP_ATTRIBUTION_ID]}
                  style={{ width: '100%', height: '100%' }}
                >
                  <CameraAndGeometryController
                    panelId={panelId}
                    center={preset.center}
                    zoom={preset.zoom}
                    polylines={preset.polylines}
                    circles={preset.circles}
                  />
                  {preset.pins.map((pin) => (
                    <PinItem
                      key={pin.id}
                      pin={pin}
                      isOpen={openPinId === pin.id}
                      onSelect={() => setOpenPinId(pin.id)}
                      onClose={() => setOpenPinId(null)}
                    />
                  ))}
                </GoogleMap>
              </EnsureMapsProvider>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-slate-400">
            <span>Displaying {preset.pins.length} geospatial nodes</span>
            <span>Provisioned via Super Admin ({SUPER_ADMIN_EMAIL})</span>
          </div>
        </div>
      )}
    </section>
  );
};

export default SuperAdminGoogleMap;
