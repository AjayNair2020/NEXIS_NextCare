import { SUPER_ADMIN_EMAIL } from '../constants';

export const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
export const GMP_DEFAULT_MAP_ID = 'DEMO_MAP_ID';

export function getGoogleMapsApiKey(): string {
  const key =
    (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
    (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
    (typeof process !== 'undefined'
      ? process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_PLATFORM_KEY
      : '') ||
    (globalThis as any).GOOGLE_MAPS_API_KEY ||
    (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
    '';
  return typeof key === 'string' ? key.trim() : '';
}

export function hasValidGoogleMapsKey(): boolean {
  const key = getGoogleMapsApiKey();
  return Boolean(key) && key !== 'YOUR_API_KEY';
}

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
}

export function isSuperAdminAuthorized(email?: string | null, role?: string | null): boolean {
  return isSuperAdminEmail(email) || role === 'SUPER_ADMIN';
}

/**
 * Parses coordinate strings like "14.5995° N, 120.9842° E (South China Sea)"
 */
export function parseDmsCoordinateString(coordStr: string): { lat: number; lng: number } | null {
  const match = coordStr.match(/(\d+(?:\.\d+)?)°\s*([NS]),\s*(\d+(?:\.\d+)?)°\s*([EW])/i);
  if (!match) return null;
  const latVal = parseFloat(match[1]);
  const latHem = match[2].toUpperCase();
  const lngVal = parseFloat(match[3]);
  const lngHem = match[4].toUpperCase();
  if (Number.isNaN(latVal) || Number.isNaN(lngVal)) return null;
  return {
    lat: latHem === 'S' ? -latVal : latVal,
    lng: lngHem === 'W' ? -lngVal : lngVal,
  };
}

export interface FleetVesselGeo {
  id: string;
  name: string;
  type: string;
  route: string;
  lat: number;
  lng: number;
  telemetryStatus: string;
  routePath: { lat: number; lng: number }[];
}

export const MARITIME_VESSEL_COORDINATES: FleetVesselGeo[] = [
  {
    id: 'MV-NEXIS-01',
    name: 'MV NEXIS-01 (Sovereign Explorer)',
    type: 'Ultra Large Container Vessel (ULCV)',
    route: 'Shanghai -> Rotterdam (via Suez Canal)',
    lat: 12.18,
    lng: 51.57,
    telemetryStatus: 'Optimal',
    routePath: [
      { lat: 31.23, lng: 121.47 },
      { lat: 22.39, lng: 114.10 },
      { lat: 1.35, lng: 103.81 },
      { lat: 12.18, lng: 51.57 },
      { lat: 29.97, lng: 32.52 },
      { lat: 36.14, lng: -5.35 },
      { lat: 51.92, lng: 4.47 },
    ],
  },
  {
    id: 'MV-NEXIS-02',
    name: 'MV NEXIS-02 (Pacific Aegis)',
    type: 'LNG Supertanker',
    route: 'Tokyo -> Los Angeles',
    lat: 34.05,
    lng: -150.24,
    telemetryStatus: 'Degraded',
    routePath: [
      { lat: 35.67, lng: 139.65 },
      { lat: 38.00, lng: 160.00 },
      { lat: 34.05, lng: -150.24 },
      { lat: 34.05, lng: -118.24 },
    ],
  },
  {
    id: 'MV-NEXIS-03',
    name: 'MV NEXIS-03 (Atlantic Savior)',
    type: 'Oil Rig Support Unit',
    route: 'Houston -> Aberdeen',
    lat: 28.52,
    lng: -89.43,
    telemetryStatus: 'Optimal',
    routePath: [
      { lat: 29.76, lng: -95.36 },
      { lat: 28.52, lng: -89.43 },
      { lat: 25.00, lng: -75.00 },
      { lat: 45.00, lng: -40.00 },
      { lat: 57.14, lng: -2.09 },
    ],
  },
  {
    id: 'MV-NEXIS-04',
    name: 'MV NEXIS-04 (Arctic Guardian)',
    type: 'Polar Research & Rescue Vessel',
    route: 'Cape Town -> Antarctic Base',
    lat: -54.28,
    lng: 36.50,
    telemetryStatus: 'Extreme Cold Alert',
    routePath: [
      { lat: -33.92, lng: 18.42 },
      { lat: -45.00, lng: 25.00 },
      { lat: -54.28, lng: 36.50 },
      { lat: -75.00, lng: -0.01 },
    ],
  },
];

export const TELEMEDICINE_VESSEL_PINS = [
  {
    id: 'TM-V1',
    patient: 'Capt. Alex Mercer',
    vessel: 'MV NEXIS Voyager',
    coordText: '14.5995° N, 120.9842° E (South China Sea)',
    position: { lat: 14.5995, lng: 120.9842 },
    priority: 'Moderate',
  },
  {
    id: 'TM-V2',
    patient: 'Eng. Elena Rostova',
    vessel: 'MV Oceanic Horizon',
    coordText: '35.6762° N, 139.6503° E (Pacific Ocean)',
    position: { lat: 35.6762, lng: 139.6503 },
    priority: 'Routine',
  },
  {
    id: 'TM-V3',
    patient: 'First Mate Marcus Vance',
    vessel: 'MV Starlight Carrier',
    coordText: '1.3521° N, 103.8198° E (Malacca Strait)',
    position: { lat: 1.3521, lng: 103.8198 },
    priority: 'Urgent',
  },
  {
    id: 'TM-V4',
    patient: 'Bosun David K.',
    vessel: 'MV Nordic Pioneer',
    coordText: '22.3193° N, 114.1694° E (Hong Kong Anchorage)',
    position: { lat: 22.3193, lng: 114.1694 },
    priority: 'Critical',
  },
];
