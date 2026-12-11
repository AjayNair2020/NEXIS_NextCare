
import { HealthMetric, Appointment, Medication, PatientProfile, Doctor, HealthIncident, TaxonomyNode, Facility, InventoryItem, TransportVehicle, OperationalService, ServiceArea, OptimizationScenario, SecurityProtocol, DynamicRACI, Role, ProductionOrder, Fulfillment, ProgramTask, EHRRecord, ComplianceKPI, SIEMEvent, NISTCategory, AgentConfig, AIAssset } from './types';

export const SUPER_ADMIN_EMAIL = "ajaybinduarti@gmail.com";

export const INITIAL_RACI: DynamicRACI = {
  dashboard: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'],
  assistant: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'PATIENT'],
  appointments: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'PATIENT'],
  operations: ['SUPER_ADMIN', 'LOGISTICS_CHIEF'],
  strategy: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF'],
  map: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF'],
  taxonomy: ['SUPER_ADMIN', 'CLINICAL_LEAD'],
  profile: ['SUPER_ADMIN', 'PATIENT'],
  rbac: ['SUPER_ADMIN'],
  planning: ['SUPER_ADMIN', 'LOGISTICS_CHIEF'],
  supplyChain: ['SUPER_ADMIN', 'LOGISTICS_CHIEF'],
  preventiveHealth: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'],
  pharmaIndustry: ['SUPER_ADMIN', 'LOGISTICS_CHIEF'],
  priceModel: ['SUPER_ADMIN', 'LOGISTICS_CHIEF', 'CLINICAL_LEAD'],
  healthOpsHub: ['SUPER_ADMIN', 'LOGISTICS_CHIEF'],
  healthGovernance: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF'],
  orcHita: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF'],
  agenticPlm: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF'],
  agenticAssets: ['SUPER_ADMIN', 'LOGISTICS_CHIEF'],
  marineCare: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'],
  teleMedicine: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'],
  healthCertificate: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'],
  phyCheckCert: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'],
  phygitalCert: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT'],
  labTestReport: ['SUPER_ADMIN', 'CLINICAL_LEAD', 'LOGISTICS_CHIEF', 'PATIENT']
};

export const MOCK_AGENTS: AgentConfig[] = [
  { id: 'ag-1', name: 'NEXIS Clinical Guardian', type: 'clinical', status: 'active', scope: ['EHR Audit', 'Symptom Validation'], mcpContexts: ['Patient History v4', 'Medical Taxonomy v2'], apiEndpoint: 'https://api.nexis.ai/v1/agents/clinical-1', safetyScore: 99.4, lastAction: '2024-01-24T10:15:00' },
  { id: 'ag-2', name: 'Logistics Pulse Dispatcher', type: 'logistics', status: 'idle', scope: ['Route Optimization', 'Fleet Sync'], mcpContexts: ['Urban Transit Map', 'Vehicle Telemetry'], apiEndpoint: 'https://api.nexis.ai/v1/agents/logi-sync', safetyScore: 98.1, lastAction: '2024-01-24T09:45:00' },
  { id: 'ag-3', name: 'Safety Sentinel AI', type: 'safety', status: 'active', scope: ['Security Mitigation', 'NIST Control Sync'], mcpContexts: ['SIEM Stream', 'Protocol Library'], apiEndpoint: 'https://api.nexis.ai/v1/agents/safety-sentinel', safetyScore: 100.0, lastAction: '2024-01-24T11:05:00' },
];

export const MOCK_AI_ASSETS: AIAssset[] = [
  { id: 'as-1', name: 'Hita-X1 Neural Cluster', type: 'HARDWARE', provider: 'NextCare Infrastructure', status: 'online', costMonthly: 12500, healthScore: 94, certified: true, installDate: '2023-06-15' },
  { id: 'as-2', name: 'Veo-Synthesis Engine Pro', type: 'SOFTWARE', provider: 'Google DeepMind / Nexis', status: 'online', costMonthly: 4500, healthScore: 98, certified: true, installDate: '2023-08-01' },
  { id: 'as-3', name: 'Regional GIS Edge Node', type: 'HARDWARE', provider: 'ESRI Spatial', status: 'maintenance', costMonthly: 2200, healthScore: 42, certified: true, installDate: '2023-09-12' },
  { id: 'as-4', name: 'Clinical MCP Protocol Stack', type: 'SOFTWARE', provider: 'Anthropic / Nexis', status: 'online', costMonthly: 1800, healthScore: 99, certified: true, installDate: '2023-11-20' },
];

export const MOCK_ORCHITA_KPIs: ComplianceKPI[] = [
  { id: 'oh-1', category: 'DEMOCRATIC', name: 'Participatory Engagement', value: '74%', status: 'compliant', trend: 'up', lastAudit: '2024-01-15', description: 'Percentage of citizens participating in city-wide feedback loops.' },
  { id: 'oh-2', category: 'URBAN', name: 'Transit Bio-Integrity', value: '92.1', status: 'compliant', trend: 'stable', lastAudit: '2024-01-10', description: 'Environmental health score for urban transit corridors.' },
  { id: 'oh-3', category: 'DEMOCRATIC', name: 'Feedback Resolution Rate', value: '88%', status: 'warning', trend: 'down', lastAudit: '2024-01-12', description: 'Speed of addressing community-raised health concerns.' },
];

export const MOCK_SIEM_EVENTS: SIEMEvent[] = [
  { id: 'ev-1', timestamp: '2023-10-24T10:15:00', type: 'access', severity: 'low', source: 'Node-SF-04', description: 'Unusual admin login pattern detected from new IP range.', status: 'mitigated' },
  { id: 'ev-2', timestamp: '2023-10-24T11:45:20', type: 'integrity', severity: 'medium', source: 'EHR-Sync-01', description: 'Database checksum mismatch in regional patient records.', status: 'investigating' },
  { id: 'ev-3', timestamp: '2023-10-24T12:05:10', type: 'network', severity: 'critical', source: 'Edge-Gateway-Main', description: 'Potential DDoS vector detected on primary clinical API.', status: 'flagged' },
  { id: 'ev-4', timestamp: '2023-10-24T13:20:00', type: 'malware', severity: 'high', source: 'Endpoint-Care-12', description: 'Unauthorized binary execution blocked in Care Wing.', status: 'mitigated' },
];

export const MOCK_NIST_CSF: NISTCategory[] = [
  { id: 'identify', name: 'Identify', score: 94, description: 'Asset Management and Risk Assessment', controls: 24 },
  { id: 'protect', name: 'Protect', score: 98, description: 'Identity Management and Data Security', controls: 32 },
  { id: 'detect', name: 'Detect', score: 92, description: 'Anomalies and Continuous Monitoring', controls: 18 },
  { id: 'respond', name: 'Respond', score: 88, description: 'Incident Analysis and Mitigation', controls: 15 },
  { id: 'recover', name: 'Recover', score: 95, description: 'Recovery Planning and Resilience', controls: 12 },
];

export const MOCK_COMPLIANCE_KPIs: ComplianceKPI[] = [
  { id: 'c1', category: 'EHS', name: 'Total Recordable Incident Rate', value: '0.42', status: 'compliant', trend: 'down', lastAudit: '2023-11-15', description: 'Occupational safety and health performance metric.' },
  { id: 'c2', category: 'EHS', name: 'Safety Audit Completion', value: '98%', status: 'compliant', trend: 'stable', lastAudit: '2023-11-20', description: 'Internal safety verification rate.' },
  { id: 'c3', category: 'ESG', name: 'Carbon Offset Progress', value: '22%', status: 'warning', trend: 'up', lastAudit: '2023-10-05', description: 'Reduction of net carbon emissions.' },
  { id: 'c4', category: 'ESG', name: 'Social Responsibility Index', value: '8.5/10', status: 'compliant', trend: 'up', lastAudit: '2023-12-01', description: 'Community impact and social equity score.' },
  { id: 'c5', category: 'ISO', name: 'ISO 27001 (Cybersecurity)', value: '94%', status: 'compliant', trend: 'stable', lastAudit: '2023-11-10', description: 'Security Management System maturity.' },
  { id: 'c6', category: 'ISO', name: 'ISO 9001 (Quality)', value: '99.1%', status: 'compliant', trend: 'stable', lastAudit: '2023-11-10', description: 'Quality Management System adherence.' },
  { id: 'c7', category: 'HIPAA', name: 'PHI Access Audit Log Integrity', value: '100%', status: 'compliant', trend: 'stable', lastAudit: '2024-01-10', description: 'Accuracy of patient data access records.' },
  { id: 'c8', category: 'HIPAA', name: 'Privacy Violations Reported', value: '0', status: 'compliant', trend: 'stable', lastAudit: '2024-01-10', description: 'Recorded data breaches or mishandling.' },
  { id: 'c9', category: 'GDPR', name: 'Data Access Request Fulfillment', value: '100%', status: 'compliant', trend: 'stable', lastAudit: '2023-12-15', description: 'Timeliness of user data requests.' },
  { id: 'c10', category: 'GDPR', name: 'Consent Revocation Latency', value: '4ms', status: 'compliant', trend: 'down', lastAudit: '2023-12-15', description: 'Real-time processing speed for user consent changes.' },
  { id: 'c11', category: 'GRI', name: 'Sustainability Reporting Level', value: 'Phase 4/5', status: 'warning', trend: 'up', lastAudit: '2023-09-20', description: 'Global Reporting Initiative framework adoption.' },
  { id: 'c12', category: 'GRI', name: 'Waste Diversion Rate', value: '72%', status: 'compliant', trend: 'up', lastAudit: '2023-09-20', description: 'Percentage of non-hazardous waste diverted from landfills.' },
];

export const MOCK_EHR_RECORDS: EHRRecord[] = [
  { id: 'ehr-1', patientId: 'p-1', type: 'condition', title: 'Hypertension', date: '2021-03-12', status: 'active', provider: 'Dr. Sarah Jenkins', facility: 'UCSF Medical Center', notes: 'Stage 1 hypertension, monitoring lifestyle changes.' },
  { id: 'ehr-2', patientId: 'p-1', type: 'lab', title: 'HbA1c', date: '2023-09-15', status: 'final', provider: 'Clinical Labs SF', facility: 'Quest Diagnostics', value: '5.4', unit: '%', referenceRange: '4.0 - 5.6%' },
  { id: 'ehr-3', patientId: 'p-1', type: 'immunization', title: 'Influenza Vaccine', date: '2023-10-02', status: 'completed', provider: 'Pharmacy Hub 3', facility: 'Walgreens Hub', notes: 'Annual seasonal flu shot administered.' },
  { id: 'ehr-4', patientId: 'p-1', type: 'procedure', title: 'Routine Echocardiogram', date: '2022-11-20', status: 'completed', provider: 'Cardiology Dept', facility: 'UCSF Medical Center', notes: 'Normal sinus rhythm, ejection fraction 62%.' },
  { id: 'ehr-5', patientId: 'p-1', type: 'lab', title: 'Lipid Panel', date: '2023-09-15', status: 'final', provider: 'Clinical Labs SF', facility: 'Quest Diagnostics', value: '185', unit: 'mg/dL', referenceRange: '< 200 mg/dL' },
  { id: 'ehr-6', patientId: 'p-1', type: 'visit', title: 'Annual Wellness Exam', date: '2023-05-10', status: 'completed', provider: 'Dr. Sarah Jenkins', facility: 'UCSF Medical Center', notes: 'Patient overall healthy. Encouraged continued exercise.' },
];

export const MOCK_PROGRAMS: ProgramTask[] = [
  { id: 't1', name: 'NEXIS Core Assistant v2.5 Deployment', menuId: 'assistant', startDay: 0, durationDays: 3, status: 'completed', progress: 100, owner: 'Eng Team', dueDate: '2023-10-25', completionDate: '2023-10-24', assignees: ['Dev Alpha', 'QA Lead'] },
  { id: 't2', name: 'Community Vaccination Drive - SoMa', menuId: 'preventiveHealth', startDay: 1, durationDays: 4, status: 'in-progress', progress: 65, owner: 'Dr. Sarah', dueDate: '2023-10-28', assignees: ['Nurse Elena', 'Clinic Staff'] },
  { id: 't3', name: 'Regional Capacity Stress Test', menuId: 'planning', startDay: 2, durationDays: 2, status: 'in-progress', progress: 40, owner: 'Logistics', dueDate: '2023-10-27', assignees: ['Marcus W.', 'Systems Eng'] },
  { id: 't4', name: 'Amoxicillin Cold-Chain Restock', menuId: 'supplyChain', startDay: 0, durationDays: 2, status: 'completed', progress: 100, owner: 'Supply Hub 1', dueDate: '2023-10-22', completionDate: '2023-10-22', assignees: ['Fleet Team 1'] },
  { id: 't5', name: 'Neurological Brain-Map UX Audit', menuId: 'taxonomy', startDay: 3, durationDays: 3, status: 'scheduled', progress: 0, owner: 'Clinical Research', dueDate: '2023-10-31', assignees: ['UX Researcher', 'Dr. Wilson'] },
  { id: 't6', name: 'Fleet Telemetry Sync Migration', menuId: 'operations', startDay: 4, durationDays: 2, status: 'scheduled', progress: 0, owner: 'Tech Ops', dueDate: '2023-11-01', assignees: ['Data Sci 1', 'Infrastructure'] },
  { id: 't7', name: 'Epidemiological Map Refresh', menuId: 'map', startDay: 1, durationDays: 5, status: 'in-progress', progress: 82, owner: 'Data Science', dueDate: '2023-10-29', assignees: ['GIS Specialist'] },
  { id: 't8', name: 'Staff RACI Matrix Validation', menuId: 'rbac', startDay: 5, durationDays: 1, status: 'scheduled', progress: 0, owner: 'Compliance', dueDate: '2023-10-30', assignees: ['HR Manager', 'Audit Team'] },
];

export const MOCK_FACILITIES: Facility[] = [
  { id: 'fac-1', name: 'UCSF Medical Center', type: 'hospital', lat: 37.7631, lng: -122.4578, status: '92% Occupancy', capacity: 500, storageLevel: 85, connectedHubId: 'log-1' },
  { id: 'fac-2', name: 'Zuckerberg SF General', type: 'hospital', lat: 37.7558, lng: -122.4047, status: 'Critical Load', capacity: 400, storageLevel: 60, connectedHubId: 'log-2' },
  { id: 'fac-3', name: 'Walgreens Pharmacy Hub', type: 'pharmacy', lat: 37.7712, lng: -122.4344, status: 'Active Dispatch', connectedHubId: 'log-1', storageLevel: 45 },
  { id: 'fac-4', name: 'Mission Health Clinic', type: 'hospital', lat: 37.7599, lng: -122.4148, status: 'Nominal', storageLevel: 90, connectedHubId: 'log-1' },
  { id: 'log-1', name: 'Bay Area Med Logistics', type: 'logistics', lat: 37.7831, lng: -122.4182, status: 'Full Stock', storageLevel: 95 },
  { id: 'log-2', name: 'South SF Supply Hub', type: 'logistics', lat: 37.7411, lng: -122.3965, status: 'Emergency Protocol', storageLevel: 30 },
];

export const MOCK_PRODUCTION_ORDERS: ProductionOrder[] = [
  { id: 'po-1', itemName: 'Surgical Masks (Box/50)', quantity: 500, status: 'in-production', priority: 'high', eta: '2023-11-02' },
  { id: 'po-2', itemName: 'Vaccine Coolers', quantity: 20, status: 'pending', priority: 'medium', eta: '2023-11-10' },
  { id: 'po-3', itemName: 'Nitrile Gloves (XL)', quantity: 1200, status: 'completed', priority: 'low', eta: '2023-10-25' },
];

export const MOCK_FULFILLMENTS: Fulfillment[] = [
  { id: 'ff-1', orderId: 'po-3', destinationFacilityId: 'fac-1', status: 'in-transit', carrier: 'FedEx Health', shippedAt: '2023-10-24' },
  { id: 'ff-2', orderId: 'po-4', destinationFacilityId: 'fac-3', status: 'processing', carrier: 'Internal Fleet' },
];

export const MOCK_SERVICE_AREAS: ServiceArea[] = [
  { id: 'sa-1', name: 'Mission / Castro District', responsibleFacilityId: 'fac-4', populationServed: 45000, criticalIncidentCount: 12, avgResponseTimeMin: 8.2, efficiencyScore: 88, lat: 37.7600, lng: -122.4200, radius: 1500 },
  { id: 'sa-2', name: 'Financial District', responsibleFacilityId: 'fac-1', populationServed: 25000, criticalIncidentCount: 3, avgResponseTimeMin: 12.5, efficiencyScore: 92, lat: 37.7900, lng: -122.4000, radius: 1000 },
  { id: 'sa-3', name: 'SoMa / Market', responsibleFacilityId: 'fac-2', populationServed: 38000, criticalIncidentCount: 22, avgResponseTimeMin: 15.4, efficiencyScore: 65, lat: 37.7750, lng: -122.4100, radius: 1800 },
];

export const MOCK_SCENARIOS: OptimizationScenario[] = [
  {
    id: 'scen-1',
    name: 'H1N1 Community Surge',
    type: 'surge',
    description: 'A 40% increase in respiratory complaints in the SoMa district over 48 hours.',
    variables: { expectedInflow: 140, staffingLevel: 85, supplyChainStability: 90 },
    aiRecommendations: {
      strategy: 'Activate secondary triage in Mission Clinic; redirect non-emergency cardiac from General to UCSF.',
      resourceShift: 'Move 500 units of Amoxicillin from Hub 1 to Pharmacy Hub 3.',
      efficiencyGain: 22
    }
  },
  {
    id: 'scen-2',
    name: 'Logistics Node Maintenance',
    type: 'disruption',
    description: 'Planned maintenance on Bay Area Med Logistics Hub reduces dispatch capacity by 50%.',
    variables: { expectedInflow: 100, staffingLevel: 100, supplyChainStability: 50 },
  }
];

export const MOCK_INVENTORY: InventoryItem[] = [
  { id: 'inv-1', name: 'Insulin Glargine', category: 'pharma', quantity: 450, unit: 'vials', status: 'optimal', locationId: 'fac-3', lastRestocked: '2023-10-15' },
  { id: 'inv-2', name: 'Amoxicillin 500mg', category: 'pharma', quantity: 120, unit: 'packs', status: 'low', locationId: 'fac-3', lastRestocked: '2023-09-20' },
  { id: 'inv-3', name: 'Ventilator G-Series', category: 'equipment', quantity: 12, unit: 'units', status: 'critical', locationId: 'fac-1', lastRestocked: '2023-08-10' },
  { id: 'inv-4', name: 'Portable MRI', category: 'equipment', quantity: 2, unit: 'units', status: 'optimal', locationId: 'fac-2', lastRestocked: '2023-07-05' },
  { id: 'inv-5', name: 'Surgical Gloves', category: 'supply', quantity: 5000, unit: 'pairs', status: 'optimal', locationId: 'log-1', lastRestocked: '2023-10-18' },
];

export const MOCK_TRANSPORTS: TransportVehicle[] = [
  { 
    id: 'v-1', 
    type: 'ambulance', 
    plate: 'MED-012', 
    status: 'en-route', 
    lat: 37.7680, 
    lng: -122.4300, 
    currentPayload: 'Critical Cardiac Patient',
    driverName: 'Officer Marcus Wright',
    lastMaintenanceDate: '2023-09-12',
    maintenanceLogs: [
      { date: '2023-09-12', description: 'Brake pad replacement and oil change.', technician: 'Robert S.' },
      { date: '2023-06-05', description: 'Tire rotation and signal lighting check.', technician: 'Marcus K.' }
    ]
  },
  { 
    id: 'v-2', 
    type: 'ambulance', 
    plate: 'MED-045', 
    status: 'available', 
    lat: 37.7558, 
    lng: -122.4047,
    driverName: 'Nurse Elena Rodriguez',
    lastMaintenanceDate: '2023-10-01',
    maintenanceLogs: [
      { date: '2023-10-01', description: 'Full medical inventory restock and sanitization.', technician: 'Hospital Team A' }
    ]
  },
  { 
    id: 'v-3', 
    type: 'logistics-truck', 
    plate: 'LOG-772', 
    status: 'available', 
    lat: 37.7831, 
    lng: -122.4182,
    driverName: 'David H. Thompson',
    lastMaintenanceDate: '2023-08-20',
    maintenanceLogs: [
      { date: '2023-08-20', description: 'Engine diagnostic and transmission fluid flush.', technician: 'SF Fleet Service' }
    ]
  },
  { 
    id: 'v-4', 
    type: 'rapid-response', 
    plate: 'RRP-003', 
    status: 'maintenance', 
    lat: 37.7411, 
    lng: -122.3965,
    driverName: 'Technician Sarah Miller',
    lastMaintenanceDate: '2023-10-18',
    maintenanceLogs: [
      { date: '2023-10-18', description: 'Emergency electrical system repair.', technician: 'Sarah Miller (Self)' }
    ]
  },
];

export const MOCK_SERVICES: OperationalService[] = [
  { id: 'srv-1', name: 'Trauma Unit Level 1', facilityId: 'fac-1', status: 'active', specialty: 'Emergency' },
  { id: 'srv-2', name: 'Radiology & Diagnostics', facilityId: 'fac-2', status: 'limited', specialty: 'Imaging' },
  { id: 'srv-3', name: 'Cold-Chain Pharmacy', facilityId: 'fac-3', status: 'active', specialty: 'Distribution' },
];

export const MOCK_DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Sarah Jenkins', specialty: 'Cardiologist', image: 'https://i.pravatar.cc/150?u=d1', location: { lat: 37.7631, lng: -122.4578 }, facilityId: 'fac-1' },
  { id: 'd2', name: 'Dr. Michael Chen', specialty: 'General Physician', image: 'https://i.pravatar.cc/150?u=d2', location: { lat: 37.7558, lng: -122.4047 }, facilityId: 'fac-2' },
  { id: 'd3', name: 'Dr. Emily Rodriguez', specialty: 'Dermatologist', image: 'https://i.pravatar.cc/150?u=d3', location: { lat: 37.7712, lng: -122.4344 }, facilityId: 'fac-3' },
  { id: 'd4', name: 'Dr. James Wilson', specialty: 'Neurologist', image: 'https://i.pravatar.cc/150?u=d4', location: { lat: 37.7831, lng: -122.4182 }, facilityId: 'fac-1' },
];

export const MOCK_PATIENTS: PatientProfile[] = [
  {
    id: 'p-1',
    fullName: 'Alex Thompson',
    dob: '1990-05-12',
    gender: 'Male',
    bloodType: 'A+',
    email: 'alex.t@example.com',
    phone: '+1 (555) 123-4567',
    address: '123 Health Ave, SF',
    lat: 37.7749,
    lng: -122.4194,
    medicalHistory: 'Mild hypertension',
    allergies: 'Peanuts',
    insuranceProvider: 'BlueCross',
    policyNumber: 'BCS-992',
    groupNumber: 'GRP-55',
    isPrimary: true,
    assignedDoctorId: 'd1',
    incidentId: 'inc-1',
    emergencyContact: { name: 'Sarah', relationship: 'Spouse', phone: '555-0101' }
  },
  {
    id: 'p-2',
    fullName: 'Jordan Lee',
    dob: '1985-11-20',
    gender: 'Non-binary',
    bloodType: 'O-',
    email: 'jordan.l@example.com',
    phone: '+1 (555) 444-5555',
    address: '456 Mission St, SF',
    lat: 37.7588,
    lng: -122.4121,
    medicalHistory: 'Asthma',
    allergies: 'None',
    insuranceProvider: 'Kaiser',
    policyNumber: 'KAI-881',
    groupNumber: 'GRP-12',
    isPrimary: false,
    assignedDoctorId: 'd2',
    incidentId: 'inc-3',
    emergencyContact: { name: 'Pat', relationship: 'Partner', phone: '555-0202' }
  }
];

export const MOCK_INCIDENTS: HealthIncident[] = [
  {
    id: 'inc-1',
    type: 'Seasonal Influenza (H1N1)',
    severity: 'medium',
    status: 'monitoring',
    lat: 37.7749,
    lng: -122.4194,
    description: 'Initial cluster detected at public transit hub.',
    detectedAt: '2023-10-01',
    cases: 12,
    causalFactor: 'Viral / Transmission',
    taxonomyId: 'tax-3-1'
  },
  {
    id: 'inc-2',
    type: 'Seasonal Influenza (H1N1)',
    severity: 'high',
    status: 'spreading',
    lat: 37.7858,
    lng: -122.4008,
    description: 'Secondary cluster in Financial District.',
    detectedAt: '2023-10-05',
    cases: 45,
    originId: 'inc-1',
    causalFactor: 'Commuter Spread',
    taxonomyId: 'tax-3-1'
  },
  {
    id: 'inc-3',
    type: 'Seasonal Influenza (H1N1)',
    severity: 'critical',
    status: 'spreading',
    lat: 37.7612,
    lng: -122.4344,
    description: 'Community outbreak in Mission District.',
    detectedAt: '2023-10-12',
    cases: 128,
    originId: 'inc-2',
    causalFactor: 'Localized Community Spread',
    taxonomyId: 'tax-3-1'
  }
];

export const MOCK_TAXONOMY: TaxonomyNode[] = [
  {
    id: 'tax-1',
    name: 'Infectious Diseases',
    description: 'Viral and Bacterial outbreaks.',
    category: 'infectious',
    children: [
      {
        id: 'tax-3-1',
        name: 'Influenza (Flu)',
        description: 'Viral respiratory infection.',
        parentId: 'tax-1',
        category: 'infectious'
      }
    ]
  }
];

export const MOCK_HEALTH_METRICS: HealthMetric[] = [
  { date: 'Mon', heartRate: 72, bloodPressure: 118, steps: 8400, sleep: 7.2 },
  { date: 'Tue', heartRate: 75, bloodPressure: 120, steps: 10200, sleep: 6.8 },
  { date: 'Wed', heartRate: 70, bloodPressure: 115, steps: 7800, sleep: 8.1 },
  { date: 'Thu', heartRate: 78, bloodPressure: 122, steps: 11000, sleep: 7.5 },
  { date: 'Fri', heartRate: 74, bloodPressure: 119, steps: 9500, sleep: 7.9 },
  { date: 'Sat', heartRate: 68, bloodPressure: 116, steps: 12500, sleep: 8.5 },
  { date: 'Sun', heartRate: 71, bloodPressure: 117, steps: 6000, sleep: 8.2 },
];

export const MOCK_MEDICATIONS: Medication[] = [
  { 
    id: 'm1', 
    name: 'Lisinopril', 
    dosage: '10mg', 
    frequency: 'Once Daily', 
    remaining: 14, 
    totalQuantity: 30, 
    nextDose: '09:00 AM',
    category: 'maintenance',
    adherenceHistory: [
      { timestamp: '2023-10-20T09:05:00', status: 'taken' },
      { timestamp: '2023-10-21T09:12:00', status: 'taken' },
      { timestamp: '2023-10-22T10:30:00', status: 'late' },
    ]
  },
  { 
    id: 'm2', 
    name: 'Vitamin D3', 
    dosage: '2000 IU', 
    frequency: 'Every Morning', 
    remaining: 45, 
    totalQuantity: 60, 
    nextDose: '08:30 AM',
    category: 'supplement',
    adherenceHistory: [
      { timestamp: '2023-10-20T08:35:00', status: 'taken' },
      { timestamp: '2023-10-21T08:32:00', status: 'taken' },
      { timestamp: '2023-10-22T08:45:00', status: 'taken' },
    ]
  },
];

export const MOCK_SECURITY_PROTOCOLS: SecurityProtocol[] = [
  { 
    id: 'sec-1', 
    name: 'HIPAA Compliance', 
    status: 'certified', 
    standard: 'HIPAA',
    description: 'All Personal Health Information (PHI) is encrypted at rest and in transit.'
  },
  { 
    id: 'sec-2', 
    name: 'AES-256 Storage', 
    status: 'active', 
    standard: 'AES-256',
    description: 'Military-grade encryption for local database and cloud sync.'
  },
  { 
    id: 'sec-3', 
    name: 'PII Shield', 
    status: 'monitoring', 
    standard: 'PII',
    description: 'Strict access controls and audit logging for Personally Identifiable Information.'
  },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: '1',
    doctorId: 'd1',
    doctorName: 'Dr. Sarah Jenkins',
    specialty: 'Cardiologist',
    date: '2023-10-24',
    time: '10:30 AM',
    status: 'upcoming',
    patientLocation: { lat: 37.7749, lng: -122.4194, address: 'Home (Mission St)' },
    outcomeMetrics: {
      distanceKm: 4.2,
      travelTimeMin: 15,
      healthGainScore: 85,
      predictedRecoveryBoost: 'Optimization of treatment plan based on latest diagnostic tools available at the facility.'
    }
  },
  {
    id: '2',
    doctorId: 'd2',
    doctorName: 'Dr. Michael Chen',
    specialty: 'General Physician',
    date: '2023-10-24',
    time: '01:15 PM',
    status: 'upcoming',
    patientLocation: { lat: 37.7558, lng: -122.4047, address: 'ZSFG Area' },
    outcomeMetrics: {
      distanceKm: 1.2,
      travelTimeMin: 5,
      healthGainScore: 92,
      predictedRecoveryBoost: 'Routine monitoring and symptom validation.'
    }
  },
  {
    id: '3',
    doctorId: 'd4',
    doctorName: 'Dr. James Wilson',
    specialty: 'Neurologist',
    date: '2023-10-25',
    time: '09:00 AM',
    status: 'upcoming',
    patientLocation: { lat: 37.7749, lng: -122.4194, address: 'Home (Mission St)' },
    outcomeMetrics: {
      distanceKm: 3.5,
      travelTimeMin: 12,
      healthGainScore: 78,
      predictedRecoveryBoost: 'Advanced brain-map synthesis and cognitive assessment.'
    }
  }
];
