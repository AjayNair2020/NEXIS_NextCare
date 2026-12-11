import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { analyzeFullSystemLineage } from '../services/gemini';
import {
  HealthIncident,
  Appointment,
  Facility,
  PatientProfile,
  TransportVehicle,
  ServiceArea,
} from '../types';
import {
  MOCK_INCIDENTS,
  MOCK_DOCTORS,
  MOCK_FACILITIES,
  MOCK_PATIENTS,
  MOCK_TAXONOMY,
  MOCK_TRANSPORTS,
  MOCK_SERVICE_AREAS,
  MOCK_INVENTORY,
  SUPER_ADMIN_EMAIL,
} from '../constants';
import {
  GMP_ATTRIBUTION_ID,
  GMP_DEFAULT_MAP_ID,
  hasValidGoogleMapsKey,
  isSuperAdminAuthorized,
} from '../utils/mapsConfig';
import { EnsureMapsProvider, MapsKeyMissingSplash, useMapsUserEmail } from './MapsProviderWrapper';

interface HealthMapProps {
  variant?: 'standard' | 'lineage' | 'dashboard' | 'operations' | 'optimizer' | 'journey' | 'appointments';
  selectedAreaId?: string | null;
  activeAppointment?: Appointment | null;
  isAnalyzerOpen?: boolean;
  onToggleAnalyzer?: () => void;
  isDarkMode?: boolean;
  userEmail?: string;
}

type GoogleMapLayerType = 'roadmap' | 'satellite' | 'terrain' | 'hybrid';

interface MapLayerConfig {
  id: GoogleMapLayerType;
  label: string;
}

const MAP_LAYERS: MapLayerConfig[] = [
  { id: 'roadmap', label: 'Standard Roadmap' },
  { id: 'satellite', label: 'World Satellite' },
  { id: 'terrain', label: 'Relief & Terrain' },
  { id: 'hybrid', label: 'Hybrid Labels & Roads' },
];

interface MarkerItemProps {
  position: { lat: number; lng: number };
  title: string;
  pinBackground: string;
  pinBorder?: string;
  pinGlyph?: string;
  scale?: number;
  labelTag?: string;
  labelVariant?: 'light' | 'dark' | 'blue';
  isInfoOpen: boolean;
  onClick: () => void;
  onCloseInfo: () => void;
  infoContent?: React.ReactNode;
}

const MarkerWithInfo: React.FC<MarkerItemProps> = ({
  position,
  title,
  pinBackground,
  pinBorder = '#ffffff',
  pinGlyph = '#ffffff',
  scale = 1,
  labelTag,
  labelVariant = 'light',
  isInfoOpen,
  onClick,
  onCloseInfo,
  infoContent,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const tagClass =
    labelVariant === 'dark'
      ? 'bg-slate-900 text-white border-white/20'
      : labelVariant === 'blue'
      ? 'bg-blue-600 text-white border-blue-400'
      : 'bg-white/95 text-slate-700 border-slate-200';

  return (
    <>
      <AdvancedMarker ref={markerRef} position={position} title={title} onClick={onClick}>
        <div className="flex flex-col items-center">
          {labelTag && (
            <div
              className={`mb-1 px-2 py-0.5 rounded-none shadow-md border text-[9px] font-black uppercase tracking-tight whitespace-nowrap ${tagClass}`}
            >
              {labelTag}
            </div>
          )}
          <Pin background={pinBackground} borderColor={pinBorder} glyphColor={pinGlyph} scale={scale} />
        </div>
      </AdvancedMarker>
      {isInfoOpen && marker && infoContent && (
        <InfoWindow anchor={marker} onCloseClick={onCloseInfo}>
          <div className="p-1 font-sans text-slate-800 max-w-[230px]">{infoContent}</div>
        </InfoWindow>
      )}
    </>
  );
};

type MapInstance = ReturnType<typeof useMap>;
type DisposableOverlay = { setMap: (m: unknown) => void };

interface HealthMapOverlaysProps {
  variant: NonNullable<HealthMapProps['variant']>;
  viewMode: 'standard' | 'lineage' | 'ops';
  showTraffic: boolean;
  selectedAreaId?: string | null;
  activeAppointment?: Appointment | null;
  onMapReady: (map: MapInstance) => void;
}

const HealthMapOverlays: React.FC<HealthMapOverlaysProps> = ({
  variant,
  viewMode,
  showTraffic,
  selectedAreaId,
  activeAppointment,
  onMapReady,
}) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const coreLib = useMapsLibrary('core');
  const polylinesRef = useRef<DisposableOverlay[]>([]);
  const circlesRef = useRef<DisposableOverlay[]>([]);
  const trafficLayerRef = useRef<DisposableOverlay | null>(null);

  useEffect(() => {
    if (map) {
      onMapReady(map);
    }
  }, [map, onMapReady]);

  useEffect(() => {
    polylinesRef.current.forEach((l) => l.setMap(null));
    polylinesRef.current = [];
    circlesRef.current.forEach((c) => c.setMap(null));
    circlesRef.current = [];
    if (trafficLayerRef.current) {
      trafficLayerRef.current.setMap(null);
      trafficLayerRef.current = null;
    }

    if (!map || !mapsLib) return;

    const newLines: DisposableOverlay[] = [];
    const newCircles: DisposableOverlay[] = [];

    if (variant === 'journey' && activeAppointment) {
      const doctor = MOCK_DOCTORS.find((d) => d.id === activeAppointment.doctorId);
      if (activeAppointment.patientLocation && doctor) {
        const patientPos = {
          lat: activeAppointment.patientLocation.lat,
          lng: activeAppointment.patientLocation.lng,
        };
        const doctorPos = { lat: doctor.location.lat, lng: doctor.location.lng };

        newLines.push(
          new mapsLib.Polyline({
            path: [patientPos, doctorPos],
            geodesic: true,
            strokeColor: '#3b82f6',
            strokeOpacity: 0.75,
            strokeWeight: 4,
            map,
          })
        );

        if (activeAppointment.outcomeMetrics) {
          newCircles.push(
            new mapsLib.Circle({
              center: doctorPos,
              radius: 300,
              strokeColor: '#10b981',
              strokeWeight: 1.5,
              strokeOpacity: 0.6,
              fillColor: '#10b981',
              fillOpacity: 0.18,
              map,
            })
          );
        }

        if (coreLib) {
          const bounds = new coreLib.LatLngBounds();
          bounds.extend(patientPos);
          bounds.extend(doctorPos);
          map.fitBounds(bounds, 50);
        }
      }
    } else if (variant === 'optimizer') {
      MOCK_SERVICE_AREAS.forEach((area: ServiceArea) => {
        const isSelected = selectedAreaId === area.id;
        const color =
          area.efficiencyScore >= 90 ? '#10b981' : area.efficiencyScore >= 75 ? '#f59e0b' : '#ef4444';

        newCircles.push(
          new mapsLib.Circle({
            center: { lat: area.lat, lng: area.lng },
            radius: area.radius,
            strokeColor: color,
            strokeWeight: isSelected ? 3 : 1.5,
            strokeOpacity: isSelected ? 1 : 0.65,
            fillColor: color,
            fillOpacity: isSelected ? 0.3 : 0.14,
            map,
          })
        );

        if (isSelected) {
          map.panTo({ lat: area.lat, lng: area.lng });
        }
      });
    } else {
      // Traffic layer & dispatch corridors
      if (showTraffic && variant !== 'appointments') {
        const trafficLayer = new mapsLib.TrafficLayer();
        trafficLayer.setMap(map);
        trafficLayerRef.current = trafficLayer;

        const corridors = [
          {
            path: [
              { lat: 37.783, lng: -122.418 },
              { lat: 37.763, lng: -122.457 },
            ],
            color: '#10b981',
          },
          {
            path: [
              { lat: 37.755, lng: -122.404 },
              { lat: 37.771, lng: -122.434 },
            ],
            color: '#f59e0b',
          },
          {
            path: [
              { lat: 37.774, lng: -122.419 },
              { lat: 37.755, lng: -122.404 },
            ],
            color: '#ef4444',
          },
          {
            path: [
              { lat: 37.783, lng: -122.418 },
              { lat: 37.741, lng: -122.396 },
            ],
            color: '#f59e0b',
          },
        ];

        corridors.forEach((c) => {
          newLines.push(
            new mapsLib.Polyline({
              path: c.path,
              strokeColor: c.color,
              strokeWeight: 5,
              strokeOpacity: 0.55,
              map,
            })
          );
        });
      }

      // Supply Chain vectors from Logistics Hub
      if (variant !== 'appointments') {
        const logHub = MOCK_FACILITIES.find((f) => f.id === 'log-1');
        if (logHub) {
          MOCK_FACILITIES.forEach((f) => {
            if (f.connectedHubId === 'log-1') {
              const flowColor =
                f.type === 'hospital' ? '#3b82f6' : f.type === 'pharmacy' ? '#06b6d4' : '#f59e0b';
              newLines.push(
                new mapsLib.Polyline({
                  path: [
                    { lat: logHub.lat, lng: logHub.lng },
                    { lat: f.lat, lng: f.lng },
                  ],
                  geodesic: true,
                  strokeColor: flowColor,
                  strokeWeight: 3,
                  strokeOpacity: 0.65,
                  map,
                })
              );
            }
          });
        }
      }

      // System Lineage connections
      if (viewMode === 'lineage' && variant !== 'dashboard' && variant !== 'appointments') {
        MOCK_FACILITIES.forEach((f) => {
          if (f.connectedHubId && f.connectedHubId !== 'log-1') {
            const hub = MOCK_FACILITIES.find((h) => h.id === f.connectedHubId);
            if (hub) {
              newLines.push(
                new mapsLib.Polyline({
                  path: [
                    { lat: hub.lat, lng: hub.lng },
                    { lat: f.lat, lng: f.lng },
                  ],
                  strokeColor: '#94a3b8',
                  strokeWeight: 2,
                  strokeOpacity: 0.6,
                  map,
                })
              );
            }
          }
        });

        MOCK_PATIENTS.forEach((p) => {
          if (p.assignedDoctorId) {
            const doc = MOCK_DOCTORS.find((d) => d.id === p.assignedDoctorId);
            const fac = doc ? MOCK_FACILITIES.find((f) => f.id === doc.facilityId) : undefined;
            if (fac) {
              newLines.push(
                new mapsLib.Polyline({
                  path: [
                    { lat: p.lat, lng: p.lng },
                    { lat: fac.lat, lng: fac.lng },
                  ],
                  strokeColor: '#3b82f6',
                  strokeWeight: 2.5,
                  strokeOpacity: 0.7,
                  map,
                })
              );
            }
          }
          if (p.incidentId) {
            const inc = MOCK_INCIDENTS.find((i) => i.id === p.incidentId);
            if (inc) {
              newLines.push(
                new mapsLib.Polyline({
                  path: [
                    { lat: inc.lat, lng: inc.lng },
                    { lat: p.lat, lng: p.lng },
                  ],
                  strokeColor: '#e11d48',
                  strokeWeight: 2,
                  strokeOpacity: 0.65,
                  map,
                })
              );
            }
          }
        });
      }
    }

    polylinesRef.current = newLines;
    circlesRef.current = newCircles;

    return () => {
      newLines.forEach((l) => l.setMap(null));
      newCircles.forEach((c) => c.setMap(null));
      if (trafficLayerRef.current) {
        trafficLayerRef.current.setMap(null);
        trafficLayerRef.current = null;
      }
    };
  }, [map, mapsLib, coreLib, variant, viewMode, showTraffic, selectedAreaId, activeAppointment]);

  return null;
};

const HealthMap: React.FC<HealthMapProps> = ({
  variant = 'standard',
  selectedAreaId,
  activeAppointment,
  isAnalyzerOpen,
  onToggleAnalyzer,
  isDarkMode,
  userEmail,
}) => {
  const mapRef = useRef<MapInstance>(null);

  const [viewMode, setViewMode] = useState<'standard' | 'lineage' | 'ops'>(
    variant === 'operations' ? 'ops' : 'standard'
  );
  const [activeBaseLayer, setActiveBaseLayer] = useState<GoogleMapLayerType>('roadmap');
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [openMarkerKey, setOpenMarkerKey] = useState<string | null>(null);
  const [infoContent, setInfoContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showTraffic, setShowTraffic] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchNotice, setSearchNotice] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  const handleMapReady = useCallback((map: MapInstance) => {
    mapRef.current = map;
  }, []);

  const contextEmail = useMapsUserEmail();
  const validKey = hasValidGoogleMapsKey();
  const isSuperAdmin = isSuperAdminAuthorized(userEmail ?? contextEmail);

  const handleNodeClick = async (node: any, type: string, markerKey: string) => {
    setOpenMarkerKey(markerKey);
    setSelectedNode({ ...node, nodeType: type });
    setLoading(true);
    setInfoContent(null);

    const related = [];
    if (type === 'FACILITY') {
      const doctors = MOCK_DOCTORS.filter((d) => d.facilityId === node.id);
      related.push(...doctors);
    } else if (type === 'INCIDENT') {
      const taxonomy = MOCK_TAXONOMY.find((t) => t.id === node.taxonomyId);
      if (taxonomy) related.push(taxonomy);
    }

    const analysis = await analyzeFullSystemLineage(node, related);
    setInfoContent(analysis);
    setLoading(false);
  };

  const handleZoom = (delta: number) => {
    if (!mapRef.current) return;
    const currentZoom = mapRef.current.getZoom() ?? 12;
    mapRef.current.setZoom(currentZoom + delta);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setSearchNotice('Geolocation is unavailable in this browser context.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setOpenMarkerKey('user-location');
        if (mapRef.current) {
          mapRef.current.panTo(coords);
          mapRef.current.setZoom(15);
        }
      },
      () => {
        setSearchNotice('Unable to acquire current GPS coordinates.');
      }
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.toLowerCase().trim();
    if (!q) return;

    const foundFacility = MOCK_FACILITIES.find(
      (f) => f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q)
    );
    const foundIncident = MOCK_INCIDENTS.find(
      (i) => i.type.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)
    );
    const target = foundFacility || foundIncident;

    if (target) {
      setSearchNotice(null);
      if (mapRef.current) {
        mapRef.current.panTo({ lat: target.lat, lng: target.lng });
        mapRef.current.setZoom(15);
      }
      if ('name' in target) {
        handleNodeClick(target, 'FACILITY', `fac-${target.id}`);
      } else {
        handleNodeClick(target, 'INCIDENT', `inc-${target.id}`);
      }
      setSearchQuery('');
    } else {
      setSearchNotice(`NEXIS: No location matches for "${searchQuery}" in current sector.`);
      setTimeout(() => setSearchNotice(null), 4000);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return '#eab308';
      case 'medium':
        return '#f97316';
      case 'high':
        return '#ef4444';
      case 'critical':
        return '#991b1b';
      default:
        return '#e11d48';
    }
  };

  // Determine visible entity sets for the current variant
  const visibleFacilities: Facility[] = (() => {
    if (variant === 'journey') return [];
    if (variant === 'optimizer' || variant === 'appointments') {
      return MOCK_FACILITIES.filter((f) => f.type === 'hospital');
    }
    return MOCK_FACILITIES;
  })();

  const visibleIncidents: HealthIncident[] =
    variant !== 'journey' &&
    variant !== 'optimizer' &&
    variant !== 'appointments' &&
    (viewMode === 'standard' || variant === 'dashboard' || variant === 'operations')
      ? MOCK_INCIDENTS
      : [];

  const visibleTransports: TransportVehicle[] =
    variant !== 'journey' &&
    variant !== 'optimizer' &&
    variant !== 'appointments' &&
    (viewMode === 'ops' || variant === 'operations')
      ? MOCK_TRANSPORTS
      : [];

  const visiblePatients: PatientProfile[] =
    variant === 'appointments' || (viewMode === 'lineage' && variant !== 'dashboard' && variant !== 'journey')
      ? MOCK_PATIENTS
      : [];

  const journeyDoctor =
    variant === 'journey' && activeAppointment
      ? MOCK_DOCTORS.find((d) => d.id === activeAppointment.doctorId)
      : undefined;

  const isEmbeddedVariant =
    variant === 'dashboard' ||
    variant === 'optimizer' ||
    variant === 'journey' ||
    variant === 'appointments';

  return (
    <div
      className={`flex ${
        isEmbeddedVariant ? 'h-full w-full min-h-[340px]' : 'h-[calc(100vh-140px)] min-h-[480px] gap-6'
      } animate-in fade-in duration-500`}
    >
      <div className="flex-1 flex flex-col gap-4 min-w-0 h-full relative overflow-hidden">
        {variant !== 'dashboard' &&
          variant !== 'operations' &&
          variant !== 'optimizer' &&
          variant !== 'journey' &&
          variant !== 'appointments' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="bg-white p-1.5 rounded-none shadow-sm border border-slate-100 flex gap-2 w-max">
                <button
                  onClick={() => setViewMode('standard')}
                  className={`px-6 py-2 rounded-none text-sm font-bold transition-all ${
                    viewMode === 'standard'
                      ? 'bg-slate-800 text-white shadow-lg'
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Tactical View
                </button>
                <button
                  onClick={() => setViewMode('lineage')}
                  className={`px-6 py-2 rounded-none text-sm font-bold transition-all ${
                    viewMode === 'lineage'
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  System Lineage
                </button>
              </div>
              <div className="px-3.5 py-2 rounded-none bg-slate-900 text-amber-400 border border-amber-500/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {isSuperAdmin ? 'Super Admin Google Map' : 'Super Admin Managed Map'} &bull;{' '}
                  {SUPER_ADMIN_EMAIL}
                </span>
              </div>
            </div>
          )}

        <div className="flex-1 flex flex-col min-h-[320px] bg-white rounded-none shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="relative flex-1 h-full w-full min-h-[320px]">
            {!validKey ? (
              <MapsKeyMissingSplash title="Google Maps Key Required for Health GIS" />
            ) : (
              <EnsureMapsProvider>
                <GoogleMap
                  id={`nexis-health-map-${variant}`}
                  defaultCenter={{ lat: 37.7749, lng: -122.4194 }}
                  defaultZoom={variant === 'dashboard' || variant === 'appointments' ? 12 : 13}
                  mapId={GMP_DEFAULT_MAP_ID}
                  mapTypeId={activeBaseLayer}
                  colorScheme={isDarkMode ? ColorScheme.DARK : ColorScheme.LIGHT}
                  gestureHandling={
                    variant === 'dashboard' || variant === 'optimizer' || variant === 'appointments'
                      ? 'cooperative'
                      : 'greedy'
                  }
                  disableDefaultUI={true}
                  internalUsageAttributionIds={[GMP_ATTRIBUTION_ID]}
                  style={{ width: '100%', height: '100%' }}
                >
                  <HealthMapOverlays
                    variant={variant}
                    viewMode={viewMode}
                    showTraffic={showTraffic}
                    selectedAreaId={selectedAreaId}
                    activeAppointment={activeAppointment}
                    onMapReady={handleMapReady}
                  />

                  {/* Facility Markers */}
                  {visibleFacilities.map((f) => {
                    const isLogistics = f.id === 'log-1' || f.type === 'logistics';
                    const color = isLogistics
                      ? '#f59e0b'
                      : f.type === 'hospital'
                      ? '#3b82f6'
                      : f.type === 'pharmacy'
                      ? '#06b6d4'
                      : '#f59e0b';
                    const showLabel =
                      variant === 'dashboard' || variant === 'operations' || variant === 'appointments';
                    const key = `fac-${f.id}`;

                    return (
                      <MarkerWithInfo
                        key={key}
                        position={{ lat: f.lat, lng: f.lng }}
                        title={f.name}
                        pinBackground={color}
                        pinBorder={isLogistics ? '#0f172a' : '#ffffff'}
                        scale={f.type === 'hospital' || isLogistics ? 1.1 : 0.9}
                        labelTag={showLabel && f.status ? f.name : undefined}
                        labelVariant="light"
                        isInfoOpen={openMarkerKey === key}
                        onClick={() => handleNodeClick(f, 'FACILITY', key)}
                        onCloseInfo={() => setOpenMarkerKey(null)}
                        infoContent={
                          <div>
                            <p className="font-black text-xs uppercase">{f.name}</p>
                            <p className="text-[10px] text-slate-500 uppercase font-bold mt-0.5">{f.type}</p>
                            <p className="text-[10px] text-blue-600 font-semibold mt-1">
                              Capacity: {f.capacity} &bull; {f.status}
                            </p>
                          </div>
                        }
                      />
                    );
                  })}

                  {/* Incident Markers */}
                  {visibleIncidents.map((inc) => {
                    const color = getSeverityColor(inc.severity);
                    const key = `inc-${inc.id}`;
                    const showLabel = variant === 'dashboard' || variant === 'standard';
                    return (
                      <MarkerWithInfo
                        key={key}
                        position={{ lat: inc.lat, lng: inc.lng }}
                        title={`${inc.type} (${inc.cases} cases)`}
                        pinBackground={color}
                        scale={1.1}
                        labelTag={showLabel ? `${inc.cases} Cases` : undefined}
                        labelVariant="dark"
                        isInfoOpen={openMarkerKey === key}
                        onClick={() => handleNodeClick(inc, 'INCIDENT', key)}
                        onCloseInfo={() => setOpenMarkerKey(null)}
                        infoContent={
                          <div>
                            <p className="font-black text-xs text-rose-600 uppercase">{inc.type}</p>
                            <p className="text-[10px] text-slate-600 mt-1">{inc.description}</p>
                            <p className="text-[10px] font-bold mt-1">
                              Severity: {inc.severity.toUpperCase()} &bull; {inc.cases} cases
                            </p>
                          </div>
                        }
                      />
                    );
                  })}

                  {/* Transport Markers */}
                  {visibleTransports.map((v) => {
                    const color =
                      v.status === 'en-route' ? '#3b82f6' : v.status === 'available' ? '#10b981' : '#64748b';
                    const key = `tr-${v.id}`;
                    return (
                      <MarkerWithInfo
                        key={key}
                        position={{ lat: v.lat, lng: v.lng }}
                        title={v.plate}
                        pinBackground={color}
                        scale={0.95}
                        labelTag={v.plate}
                        labelVariant="dark"
                        isInfoOpen={openMarkerKey === key}
                        onClick={() => setOpenMarkerKey(key)}
                        onCloseInfo={() => setOpenMarkerKey(null)}
                        infoContent={
                          <div>
                            <p className="font-black text-xs">{v.plate}</p>
                            <p className="text-[10px] text-slate-500 uppercase">{v.type}</p>
                            <p className="text-[10px] text-blue-600 font-bold mt-1">Status: {v.status}</p>
                            {v.currentPayload && (
                              <p className="text-[10px] text-slate-600 mt-0.5">{v.currentPayload}</p>
                            )}
                          </div>
                        }
                      />
                    );
                  })}

                  {/* Patient Markers */}
                  {visiblePatients.map((p) => {
                    const key = `pat-${p.id}`;
                    return (
                      <MarkerWithInfo
                        key={key}
                        position={{ lat: p.lat, lng: p.lng }}
                        title={p.fullName}
                        pinBackground="#2563eb"
                        scale={0.95}
                        labelTag={variant === 'appointments' ? p.fullName : undefined}
                        labelVariant="blue"
                        isInfoOpen={openMarkerKey === key}
                        onClick={() => handleNodeClick(p, 'PATIENT', key)}
                        onCloseInfo={() => setOpenMarkerKey(null)}
                        infoContent={
                          <div>
                            <p className="font-black text-xs">{p.fullName}</p>
                            <p className="text-[10px] text-slate-500">{p.address}</p>
                            <p className="text-[10px] text-blue-600 font-bold mt-1">Blood Type: {p.bloodType}</p>
                          </div>
                        }
                      />
                    );
                  })}

                  {/* Patient Journey Markers */}
                  {variant === 'journey' && activeAppointment?.patientLocation && (
                    <MarkerWithInfo
                      position={{
                        lat: activeAppointment.patientLocation.lat,
                        lng: activeAppointment.patientLocation.lng,
                      }}
                      title="Your Location"
                      pinBackground="#3b82f6"
                      scale={1.0}
                      labelTag="Patient"
                      labelVariant="blue"
                      isInfoOpen={openMarkerKey === 'journey-patient'}
                      onClick={() => setOpenMarkerKey('journey-patient')}
                      onCloseInfo={() => setOpenMarkerKey(null)}
                      infoContent={
                        <div>
                          <p className="font-black text-xs">Patient Origin</p>
                          <p className="text-[10px] text-slate-600">
                            {activeAppointment.patientLocation.address}
                          </p>
                        </div>
                      }
                    />
                  )}

                  {variant === 'journey' && journeyDoctor && (
                    <MarkerWithInfo
                      position={{ lat: journeyDoctor.location.lat, lng: journeyDoctor.location.lng }}
                      title={journeyDoctor.name}
                      pinBackground="#10b981"
                      scale={1.15}
                      labelTag={journeyDoctor.name}
                      labelVariant="light"
                      isInfoOpen={openMarkerKey === 'journey-doctor'}
                      onClick={() => setOpenMarkerKey('journey-doctor')}
                      onCloseInfo={() => setOpenMarkerKey(null)}
                      infoContent={
                        <div>
                          <p className="font-black text-xs">{journeyDoctor.name}</p>
                          <p className="text-[10px] text-emerald-600 font-bold">{journeyDoctor.specialty}</p>
                          {activeAppointment?.outcomeMetrics && (
                            <p className="text-[10px] text-slate-600 mt-1">
                              Health Gain: {activeAppointment.outcomeMetrics.healthGainScore}%
                            </p>
                          )}
                        </div>
                      }
                    />
                  )}

                  {/* User Geolocation Marker */}
                  {userLocation && (
                    <MarkerWithInfo
                      position={userLocation}
                      title="Your Current Location"
                      pinBackground="#f59e0b"
                      scale={1.1}
                      labelTag="You"
                      labelVariant="dark"
                      isInfoOpen={openMarkerKey === 'user-location'}
                      onClick={() => setOpenMarkerKey('user-location')}
                      onCloseInfo={() => setOpenMarkerKey(null)}
                      infoContent={<p className="font-bold text-xs">Active GPS Location</p>}
                    />
                  )}
                </GoogleMap>
              </EnsureMapsProvider>
            )}

            {/* Map Top-Right Controls */}
            <div className="absolute right-4 top-4 z-[20] flex flex-col items-end gap-2.5">
              {onToggleAnalyzer && (
                <button
                  onClick={onToggleAnalyzer}
                  className={`bg-white/95 backdrop-blur-md p-3 rounded-none shadow-xl border-2 transition-all duration-300 group ${
                    isAnalyzerOpen
                      ? 'border-amber-500 bg-amber-50 text-amber-600 ring-4 ring-amber-500/10'
                      : 'border-slate-100 text-amber-500 hover:border-amber-200 hover:scale-105'
                  }`}
                  title="Launch Spatial Intelligence Analyzer"
                >
                  <svg
                    className={`w-5 h-5 ${isAnalyzerOpen ? 'animate-pulse' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                    />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              )}

              {/* Map Layer Intelligence Menu */}
              <div className="relative">
                <button
                  onClick={() => setIsLayerMenuOpen(!isLayerMenuOpen)}
                  className={`bg-white/90 backdrop-blur-md p-2.5 rounded-none shadow-xl border transition-all duration-300 ${
                    isLayerMenuOpen
                      ? 'border-blue-500 text-blue-600 ring-2 ring-blue-500/20'
                      : 'border-slate-100 text-slate-600 hover:text-blue-500'
                  }`}
                  title="Google Maps Layer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                </button>

                {isLayerMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white/95 backdrop-blur-xl rounded-none shadow-2xl border border-slate-100 overflow-hidden p-2 z-[30]">
                    <div className="px-4 py-2.5 border-b border-slate-100 mb-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Google Maps Type
                      </p>
                    </div>
                    <div className="space-y-1">
                      {MAP_LAYERS.map((layer) => (
                        <button
                          key={layer.id}
                          onClick={() => {
                            setActiveBaseLayer(layer.id);
                            setIsLayerMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-none transition-all ${
                            activeBaseLayer === layer.id
                              ? 'bg-blue-50 text-blue-700 font-bold'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-[11px] font-black uppercase tracking-widest">{layer.label}</span>
                          <div
                            className={`w-2 h-2 rounded-full ${
                              activeBaseLayer === layer.id ? 'bg-blue-500' : 'bg-slate-200'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Zoom Controls */}
              <div className="bg-white/90 backdrop-blur-md rounded-none shadow-xl border border-slate-100 flex flex-col overflow-hidden">
                <button
                  onClick={() => handleZoom(1)}
                  className="p-2.5 hover:bg-slate-50 text-slate-600 transition-colors border-b border-slate-100"
                  title="Zoom In"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
                <button
                  onClick={() => handleZoom(-1)}
                  className="p-2.5 hover:bg-slate-50 text-slate-600 transition-colors"
                  title="Zoom Out"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                  </svg>
                </button>
              </div>

              {variant !== 'optimizer' && variant !== 'journey' && (
                <>
                  <button
                    onClick={handleLocateMe}
                    className="bg-white/90 backdrop-blur-md p-2.5 rounded-none shadow-xl border border-slate-100 text-blue-600 hover:bg-blue-50 transition-colors"
                    title="Center on My Location"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </button>

                  <div className="bg-white/90 backdrop-blur-md p-2 rounded-none shadow-xl border border-slate-100 flex items-center gap-2.5">
                    <div
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        showTraffic ? 'bg-blue-500' : 'bg-slate-300'
                      }`}
                    />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Traffic
                    </span>
                    <button
                      onClick={() => setShowTraffic(!showTraffic)}
                      className={`w-8 h-4.5 rounded-full relative transition-colors ${
                        showTraffic ? 'bg-blue-600' : 'bg-slate-300'
                      }`}
                    >
                      <div
                        className={`w-3 h-3 bg-white rounded-full transition-transform ${
                          showTraffic ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Bottom-left Legend & Super Admin Tag */}
            {(viewMode === 'standard' || variant === 'dashboard') && (
              <div className="absolute bottom-4 left-4 z-[20]">
                <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-none shadow-xl border border-slate-100 min-w-[165px]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      Health Severity
                    </p>
                    <span className="text-[8px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-none uppercase">
                      Google Maps
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-900" />
                      <span className="text-[10px] font-bold text-slate-700">Level 4: Critical</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                      <span className="text-[10px] font-bold text-slate-700">Level 3: High</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                      <span className="text-[10px] font-bold text-slate-700">Level 2: Moderate</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                      <span className="text-[10px] font-bold text-slate-700">Level 1: Observation</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Top-left Map Search + Inline Feedback */}
            {variant !== 'optimizer' && variant !== 'journey' && variant !== 'appointments' && (
              <div className="absolute left-4 top-4 z-[20] w-72 space-y-2">
                <form onSubmit={handleSearch}>
                  <div className="bg-white/95 backdrop-blur-md rounded-none shadow-xl border border-slate-100 flex items-center px-3.5 py-1.5 transition-all focus-within:ring-2 focus-within:ring-blue-500/20">
                    <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Locate Facility, Incident, or Node..."
                      className="bg-transparent border-none focus:ring-0 text-xs font-medium w-full ml-2 text-slate-800 focus:outline-none"
                    />
                  </div>
                </form>
                {searchNotice && (
                  <div className="bg-slate-900/95 text-amber-300 text-[10px] font-bold px-3 py-2 rounded-none border border-amber-500/30 shadow-lg">
                    {searchNotice}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Side Spatial Inspector on Standalone Map View */}
      {variant !== 'dashboard' &&
        variant !== 'operations' &&
        variant !== 'optimizer' &&
        variant !== 'journey' &&
        variant !== 'appointments' && (
          <div className="w-96 flex flex-col gap-4">
            {selectedNode ? (
              <div className="bg-white rounded-none shadow-sm border border-slate-100 p-6 flex-1 flex flex-col min-h-0 overflow-y-auto animate-in slide-in-from-right-4">
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className={`w-14 h-14 rounded-none flex items-center justify-center text-white text-xl shadow-lg ${
                      selectedNode.nodeType === 'FACILITY'
                        ? 'bg-blue-500'
                        : selectedNode.severity === 'critical'
                        ? 'bg-red-900'
                        : 'bg-rose-500'
                    }`}
                  >
                    {selectedNode.name?.charAt(0) || selectedNode.type?.charAt(0) || 'L'}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 leading-tight">
                      {selectedNode.name || selectedNode.type}
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      Node: {selectedNode.nodeType}{' '}
                      {selectedNode.severity ? `(${selectedNode.severity.toUpperCase()})` : ''}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-slate-50 rounded-none p-4 border border-slate-100">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-2">Node Properties</h4>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-slate-400">System ID</p>
                        <p className="font-bold text-slate-700">{selectedNode.id}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Sync Status</p>
                        <p
                          className={`font-bold ${
                            selectedNode.severity === 'critical' ? 'text-red-600' : 'text-blue-600'
                          }`}
                        >
                          {selectedNode.status || 'Verified'}
                        </p>
                      </div>
                      {selectedNode.cases && (
                        <div className="col-span-2 pt-2 border-t border-slate-200 mt-2">
                          <p className="text-slate-400">Total Recorded Load</p>
                          <p className="text-lg font-black text-slate-800">{selectedNode.cases} Active Cases</p>
                        </div>
                      )}
                      {selectedNode.causalFactor && (
                        <div className="col-span-2 pt-2 border-t border-slate-200 mt-2">
                          <p className="text-slate-400">Causal Identity</p>
                          <p className="text-xs font-black text-rose-600 uppercase tracking-tight">
                            {selectedNode.causalFactor}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full animate-pulse ${
                          selectedNode.nodeType === 'INCIDENT' ? 'bg-rose-500' : 'bg-blue-500'
                        }`}
                      />
                      AI Lineage Insights
                    </h4>
                    {loading ? (
                      <div className="space-y-4">
                        <div className="h-4 bg-slate-100 rounded-none w-full animate-pulse" />
                        <div className="h-4 bg-slate-100 rounded-none w-5/6 animate-pulse" />
                      </div>
                    ) : infoContent ? (
                      <div className="prose prose-sm text-slate-600 text-xs leading-relaxed whitespace-pre-wrap">
                        {infoContent}
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-none shadow-sm border border-slate-100 p-8 flex-1 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Spatial Inspector</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Select any map entity to visualize clinical lineage and real-time operational metrics.
                </p>
              </div>
            )}
          </div>
        )}
    </div>
  );
};

export default HealthMap;
