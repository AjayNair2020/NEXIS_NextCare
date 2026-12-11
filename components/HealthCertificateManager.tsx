import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  FileText, 
  Printer, 
  Download, 
  QrCode, 
  Stethoscope, 
  FlaskConical, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User, 
  Plus, 
  Search, 
  Filter, 
  ChevronRight, 
  X, 
  Check, 
  Copy, 
  Share2, 
  Sparkles, 
  Eye, 
  Activity, 
  Heart, 
  Cpu, 
  Lock, 
  RefreshCw, 
  BadgeCheck, 
  ShieldAlert,
  ArrowUpRight,
  ExternalLink,
  Camera
} from 'lucide-react';
import { HealthCertificateRecord, CertificateType, CertificateStatus, FitnessOutcome, User as UserType } from '../types';
import PhygitalQrScanner from './PhygitalQrScanner';
import CertificateQrCode from './CertificateQrCode';

interface HealthCertificateManagerProps {
  isDarkMode?: boolean;
  activeSubTab?: string;
  onSelectSubTab?: (subTab: string) => void;
  user?: UserType;
}

const INITIAL_CERTIFICATES: HealthCertificateRecord[] = [
  {
    id: 'cert-101',
    certificateNumber: 'MED-STCW-2026-8842',
    type: 'phyCheck',
    title: 'STCW International Maritime Medical Fitness Certificate',
    status: 'certified',
    requestDate: '2026-09-12',
    issueDate: '2026-09-15',
    expiryDate: '2028-09-15',
    priority: 'ROUTINE',
    purpose: 'Biennial Mandatory Maritime STCW Reg. I/9 & MLC 2006 Renewal',
    issuingAuthority: 'International Maritime Health Authority / NEXIS Global Clinical Board',
    patient: {
      id: 'p-8821',
      fullName: 'Capt. Jonathan Vance',
      dob: '1982-04-18',
      age: 44,
      gender: 'Male',
      nationality: 'United Kingdom',
      seamanBookOrId: 'SB-UK-992140',
      rankOrRole: 'Master Mariner / Ship Captain',
      vesselOrCompany: 'NEXIS Voyager (IMO 9876543)',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    },
    dataCollection: {
      collectedAt: '2026-09-14 09:30 UTC',
      collectedBy: 'Nurse Practitioner Sarah Lin, RN',
      vitals: {
        bloodPressure: '118/76',
        heartRate: 66,
        spo2: 99,
        tempCelsius: 36.6,
        bmi: 23.8,
        heightCm: 182,
        weightKg: 78.8,
        respiratoryRate: 14,
        fastingBloodSugarMgDl: 92
      },
      physicalExam: {
        visualAcuityRight: '20/20 (Uncorrected)',
        visualAcuityLeft: '20/20 (Uncorrected)',
        colorVision: 'Normal',
        hearingAcuity: 'Normal',
        cardiovascular: 'Normal',
        respiratory: 'Clear',
        musculoskeletal: 'Full ROM',
        neurological: 'Intact Reflexes',
        skinAndHygiene: 'Normal',
        dentalFitness: 'Satisfactory'
      },
      notes: 'Excellent general physical health. Normal audiogram across 500-4000 Hz spectrum. Negative for hernia or spinal deformities.'
    },
    medicalReview: {
      reviewerName: 'Dr. Elena Rostova, MD, FRCPath',
      reviewerRole: 'Chief Maritime Medical Examiner',
      reviewerLicense: 'IMO-MED-EX-84920',
      reviewDate: '2026-09-15 14:15 UTC',
      fitnessOutcome: 'FIT_UNRESTRICTED',
      restrictions: ['No operational restrictions', 'Bridge and engine watchstanding certified'],
      clinicalFindingsSummary: 'Candidate meets all physical, mental, and sensory criteria outlined in STCW 78/95 Regulation I/9 and ILO/WHO guidelines.',
      recommendations: ['Maintain regular cardiovascular conditioning', 'Next standard physical re-examination due September 2028'],
      approved: true,
      digitalSignatureHash: '0x8f29c4ba773e21a009bcfa19e4871d339021a8d3e218'
    }
  },
  {
    id: 'cert-102',
    certificateNumber: 'PHYGITAL-PASS-2026-904',
    type: 'phygital',
    title: 'Sovereign Phygital Health Passport & Biometric Token',
    status: 'certified',
    requestDate: '2026-09-14',
    issueDate: '2026-09-16',
    expiryDate: '2027-09-16',
    priority: 'EXPEDITED',
    purpose: 'Cross-Border Port Health Clearance & Smart NFC Boarding Key',
    issuingAuthority: 'Sovereign Digital Health Trust & Maritime Port Authority Consortium',
    patient: {
      id: 'p-7734',
      fullName: 'Elena Cruz',
      dob: '1991-08-25',
      age: 35,
      gender: 'Female',
      nationality: 'Philippines',
      seamanBookOrId: 'SB-PH-448102',
      rankOrRole: 'Second Navigation Officer',
      vesselOrCompany: 'Starlight Carrier (IMO 9451122)',
      photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80'
    },
    dataCollection: {
      collectedAt: '2026-09-15 11:20 UTC',
      collectedBy: 'Digital Identity Registrar K. Tanaka',
      vitals: {
        bloodPressure: '112/72',
        heartRate: 70,
        spo2: 99,
        tempCelsius: 36.5,
        bmi: 21.9,
        heightCm: 167,
        weightKg: 61.2,
        respiratoryRate: 15,
        fastingBloodSugarMgDl: 88
      },
      phygitalSecurity: {
        nfcChipUid: '04:B8:2C:99:A1:6D:80',
        cryptographicHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        ledgerBlockHeight: 5104882,
        blockchainTx: '0x94f08c312781a95b87c7128d5412a819c9e887a0',
        publicSignerKey: 'ed25519:MCowBQYDK2VwAyEA4xR9K1x17lB8a77QZ8u1xYgW401',
        qrVerificationUrl: 'https://verify.nexis.health/cert/PHYGITAL-PASS-2026-904',
        biometricHash: 'bio:facial:99281a8b:iris:8412ff01',
        securityFeatures: [
          'Encrypted Hardware NFC Tap (NTAG424 DNA)',
          'Cryptographic Zero-Knowledge Health Attestation',
          'Anti-tamper Dynamic QR Watermark',
          'W3C Verifiable Credential v2.0 Compliance'
        ]
      },
      notes: 'Biometric capture matched with Seaman identity book. NFC chip paired and cryptographic token minted to sovereign hardware wallet.'
    },
    medicalReview: {
      reviewerName: 'Dr. Arthur Sterling, MD, DTM&H',
      reviewerRole: 'Chief Clinical Informatics Officer',
      reviewerLicense: 'MED-INFO-39102',
      reviewDate: '2026-09-16 08:45 UTC',
      fitnessOutcome: 'FIT_UNRESTRICTED',
      restrictions: ['Valid for all international deep sea transit and port disembarkations'],
      clinicalFindingsSummary: 'Verified biometric signatures align with validated health records and immunization passports.',
      recommendations: ['Keep physical badge or NFC card within proximity during port authority scanning.'],
      approved: true,
      digitalSignatureHash: '0x71a2e99c15b94f01481d4a0081e289cba4801e'
    }
  },
  {
    id: 'cert-103',
    certificateNumber: 'LAB-REP-2026-4419',
    type: 'labReport',
    title: 'Comprehensive Maritime Toxicology & Clinical Pathology Panel',
    status: 'certified',
    requestDate: '2026-09-16',
    issueDate: '2026-09-17',
    expiryDate: '2027-03-17',
    priority: 'EXPEDITED',
    purpose: 'Pre-Deployment Toxicology, Liver/Metabolic Screening & Infectious Serology',
    issuingAuthority: 'NEXIS Accredited Marine Diagnostic Pathology Laboratories (ISO 15189)',
    patient: {
      id: 'p-3319',
      fullName: 'Mateo Rossi',
      dob: '1987-11-03',
      age: 38,
      gender: 'Male',
      nationality: 'Italy',
      seamanBookOrId: 'SB-IT-718290',
      rankOrRole: 'First Assistant Engineer',
      vesselOrCompany: 'Oceanic Horizon (IMO 9781190)',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80'
    },
    dataCollection: {
      collectedAt: '2026-09-16 07:15 UTC',
      collectedBy: 'Phlebotomist Marco Valeri, CPT',
      labPanels: [
        { panelName: 'Hematology', testName: 'Hemoglobin (Hb)', result: '15.4', unit: 'g/dL', referenceRange: '13.5 - 17.5', flag: 'NORMAL' },
        { panelName: 'Hematology', testName: 'White Blood Cells (WBC)', result: '6.8', unit: 'x10³/µL', referenceRange: '4.5 - 11.0', flag: 'NORMAL' },
        { panelName: 'Hematology', testName: 'Platelet Count', result: '245', unit: 'x10³/µL', referenceRange: '150 - 450', flag: 'NORMAL' },
        { panelName: 'Biochemistry', testName: 'Fasting Plasma Glucose', result: '94', unit: 'mg/dL', referenceRange: '70 - 99', flag: 'NORMAL' },
        { panelName: 'Biochemistry', testName: 'Serum Creatinine', result: '0.92', unit: 'mg/dL', referenceRange: '0.70 - 1.30', flag: 'NORMAL' },
        { panelName: 'Biochemistry', testName: 'ALT / SGPT (Liver Function)', result: '28', unit: 'U/L', referenceRange: '7 - 56', flag: 'NORMAL' },
        { panelName: 'Lipid Profile', testName: 'Total Cholesterol', result: '178', unit: 'mg/dL', referenceRange: '< 200', flag: 'NORMAL' },
        { panelName: 'Toxicology', testName: '10-Panel Drug Screen (Urine)', result: 'Negative', unit: 'qualitative', referenceRange: 'Negative', flag: 'NORMAL' },
        { panelName: 'Toxicology', testName: 'Blood Alcohol Content (BAC)', result: '0.00', unit: '%', referenceRange: '0.00', flag: 'NORMAL' },
        { panelName: 'Infectious Disease', testName: 'Hepatitis B Surface Ag', result: 'Non-Reactive', unit: 'index', referenceRange: 'Non-Reactive', flag: 'NORMAL' },
        { panelName: 'Infectious Disease', testName: 'HIV 1 & 2 Ab/Ag Combo', result: 'Non-Reactive', unit: 'index', referenceRange: 'Non-Reactive', flag: 'NORMAL' }
      ],
      notes: 'All specimen chains of custody preserved under temperature control (4°C). Barcode specimen tracked as #SPEC-ROT-99124-B.'
    },
    medicalReview: {
      reviewerName: 'Dr. Julian Sterling, MD, FRCPath',
      reviewerRole: 'Consultant Clinical Pathologist',
      reviewerLicense: 'LAB-PATH-88120',
      reviewDate: '2026-09-17 10:30 UTC',
      fitnessOutcome: 'FIT_UNRESTRICTED',
      restrictions: ['No clinical pathology or toxicological contraindications'],
      clinicalFindingsSummary: 'Complete blood count, metabolic chemistry, and renal profiles are within normal physiological thresholds. 10-panel substance screening is negative.',
      recommendations: ['Routine follow-up in 12 months per shipping company health protocol.'],
      approved: true,
      digitalSignatureHash: '0x33b8a1c902fe7710bca8721c009bfa5521'
    }
  },
  {
    id: 'cert-104',
    certificateNumber: 'MED-STCW-2026-8859',
    type: 'phyCheck',
    title: 'Pre-Employment Seafarer Medical Examination & Fitness Cert',
    status: 'in_review',
    requestDate: '2026-09-17',
    priority: 'EXPEDITED',
    purpose: 'Pre-Employment Deck Crew Induction & Physical Capacity Test',
    issuingAuthority: 'International Maritime Health Authority / Port of Singapore Clinic',
    patient: {
      id: 'p-1092',
      fullName: 'Lars Lindqvist',
      dob: '1995-02-14',
      age: 31,
      gender: 'Male',
      nationality: 'Norway',
      seamanBookOrId: 'SB-NO-663201',
      rankOrRole: 'Able Seaman / Deck Bosun',
      vesselOrCompany: 'Nordic Pioneer (IMO 9821034)',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80'
    },
    dataCollection: {
      collectedAt: '2026-09-18 08:45 UTC',
      collectedBy: 'Dr. Priya Patel, MBBS',
      vitals: {
        bloodPressure: '124/80',
        heartRate: 72,
        spo2: 98,
        tempCelsius: 36.7,
        bmi: 24.2,
        heightCm: 179,
        weightKg: 77.5,
        respiratoryRate: 16,
        fastingBloodSugarMgDl: 96
      },
      physicalExam: {
        visualAcuityRight: '20/25 (Corrected)',
        visualAcuityLeft: '20/20 (Corrected)',
        colorVision: 'Normal',
        hearingAcuity: 'Normal',
        cardiovascular: 'Normal',
        respiratory: 'Clear',
        musculoskeletal: 'Full ROM',
        neurological: 'Intact Reflexes',
        skinAndHygiene: 'Normal',
        dentalFitness: 'Satisfactory'
      },
      notes: 'Slight myopia in right eye; corrected to 20/25 with prescription lenses. Physical endurance test and ladder climb test completed successfully.'
    },
    medicalReview: {
      reviewerName: 'Dr. Elena Rostova, MD, FRCPath',
      reviewerRole: 'Chief Maritime Medical Examiner',
      reviewerLicense: 'IMO-MED-EX-84920',
      fitnessOutcome: 'FIT_WITH_LIMITATIONS',
      restrictions: ['Must carry and wear spare corrective lenses during watchkeeping'],
      clinicalFindingsSummary: 'Seafarer is fit for duty with corrective vision condition.',
      recommendations: ['Keep one spare pair of eyeglasses on board vessel at all times.'],
      approved: false
    }
  },
  {
    id: 'cert-105',
    certificateNumber: 'REQ-PHYG-2026-118',
    type: 'phygital',
    title: 'Sovereign Phygital Health Passport Request',
    status: 'data_collection',
    requestDate: '2026-09-18',
    priority: 'ROUTINE',
    purpose: 'Sovereign Digital Port Clearance ID for South Pacific Line',
    issuingAuthority: 'Sovereign Digital Health Trust',
    patient: {
      id: 'p-9904',
      fullName: 'Chloe Dupont',
      dob: '1993-06-11',
      age: 33,
      gender: 'Female',
      nationality: 'France',
      seamanBookOrId: 'SB-FR-881290',
      rankOrRole: 'Environmental Compliance Officer',
      vesselOrCompany: 'EcoMariner (IMO 9901411)',
      photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80'
    },
    dataCollection: {
      collectedAt: '2026-09-18 14:00 UTC',
      collectedBy: 'Registrar M. Chen',
      vitals: {
        bloodPressure: '116/74',
        heartRate: 64,
        spo2: 100,
        tempCelsius: 36.4,
        bmi: 22.0,
        heightCm: 170,
        weightKg: 63.5,
        respiratoryRate: 14,
        fastingBloodSugarMgDl: 90
      },
      notes: 'NFC chip pairing pending physical badge issuance at port facility terminal.'
    },
    medicalReview: {
      approved: false
    }
  }
];

export const HealthCertificateManager: React.FC<HealthCertificateManagerProps> = ({
  isDarkMode = false,
  activeSubTab = 'phyCheckCert',
  onSelectSubTab,
  user
}) => {
  // Active internal sub-menu: 'phyCheckCert' | 'phygitalCert' | 'labTestReport'
  const [currentTab, setCurrentTab] = useState<'phyCheckCert' | 'phygitalCert' | 'labTestReport'>(() => {
    if (activeSubTab === 'phygitalCert') return 'phygitalCert';
    if (activeSubTab === 'labTestReport') return 'labTestReport';
    return 'phyCheckCert';
  });

  // Sync when activeSubTab prop changes from external sidebar
  useEffect(() => {
    if (activeSubTab === 'phygitalCert' || activeSubTab === 'labTestReport' || activeSubTab === 'phyCheckCert') {
      setCurrentTab(activeSubTab);
    } else if (activeSubTab === 'healthCertificate') {
      setCurrentTab('phyCheckCert');
    }
  }, [activeSubTab]);

  const handleTabChange = (tab: 'phyCheckCert' | 'phygitalCert' | 'labTestReport') => {
    setCurrentTab(tab);
    if (onSelectSubTab) {
      onSelectSubTab(tab);
    }
  };

  const [certificates, setCertificates] = useState<HealthCertificateRecord[]>(INITIAL_CERTIFICATES);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CertificateStatus>('ALL');
  const [selectedCert, setSelectedCert] = useState<HealthCertificateRecord | null>(INITIAL_CERTIFICATES[0]);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isDataCollectionModalOpen, setIsDataCollectionModalOpen] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [scannerInitialCertNumber, setScannerInitialCertNumber] = useState<string | undefined>(undefined);
  const [copyNotification, setCopyNotification] = useState<string | null>(null);

  // Form states for New Request
  const [newRequestForm, setNewRequestForm] = useState({
    fullName: '',
    dob: '1990-01-01',
    age: 36,
    gender: 'Male',
    nationality: 'Singapore',
    seamanBookOrId: '',
    rankOrRole: 'Deck Officer',
    vesselOrCompany: 'NEXIS Voyager',
    purpose: 'Standard Maritime Medical Fitness Certification',
    priority: 'ROUTINE' as 'ROUTINE' | 'EXPEDITED' | 'EMERGENCY',
    type: 'phyCheck' as CertificateType
  });

  // Filter certificates by active sub-tab category
  const activeType: CertificateType = 
    currentTab === 'phygitalCert' ? 'phygital' :
    currentTab === 'labTestReport' ? 'labReport' : 'phyCheck';

  const filteredCerts = certificates.filter(cert => {
    const matchesType = cert.type === activeType;
    const matchesStatus = statusFilter === 'ALL' || cert.status === statusFilter;
    const matchesSearch = 
      cert.certificateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.patient.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.patient.rankOrRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.patient.vesselOrCompany.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesStatus && matchesSearch;
  });

  // Copy helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyNotification(`${label} copied to clipboard!`);
    setTimeout(() => setCopyNotification(null), 3000);
  };

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Download certificate as standalone formatted HTML file or JSON
  const handleDownloadHTML = (cert: HealthCertificateRecord) => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Health Certificate - ${cert.certificateNumber}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #0f172a; background: #fff; }
    .cert-box { border: 4px double #0284c7; padding: 32px; max-width: 800px; margin: 0 auto; border-radius: 0px; position: relative; }
    .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 80px; color: rgba(2, 132, 199, 0.04); font-weight: 900; pointer-events: none; }
    .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px; }
    .title { font-size: 20px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; color: #0369a1; }
    .cert-num { font-family: monospace; font-size: 14px; color: #64748b; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .label { font-size: 11px; text-transform: uppercase; font-weight: 800; color: #64748b; }
    .val { font-size: 14px; font-weight: 700; color: #0f172a; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 0px; background: #dcfce7; color: #15803d; font-weight: 800; font-size: 12px; text-transform: uppercase; }
    .footer { border-top: 2px solid #e2e8f0; padding-top: 20px; margin-top: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
    .stamp-box { border: 2px dashed #0284c7; padding: 12px; border-radius: 0px; text-align: center; width: 180px; }
  </style>
</head>
<body>
  <div class="cert-box">
    <div class="watermark">OFFICIAL NEXIS</div>
    <div class="header">
      <div style="font-size: 12px; font-weight: 800; color: #0284c7; letter-spacing: 2px;">INTERNATIONAL MARITIME HEALTH AUTHORITY</div>
      <div class="title">${cert.title}</div>
      <div class="cert-num">CERTIFICATE NO: ${cert.certificateNumber}</div>
      <div style="margin-top: 8px;"><span class="status-badge">${cert.status === 'certified' ? 'VALID & CERTIFIED' : cert.status.toUpperCase()}</span></div>
    </div>
    <div class="grid">
      <div>
        <div class="label">Candidate Name</div>
        <div class="val">${cert.patient.fullName}</div>
      </div>
      <div>
        <div class="label">Date of Birth / Age</div>
        <div class="val">${cert.patient.dob} (${cert.patient.age} yrs)</div>
      </div>
      <div>
        <div class="label">Passport / Seaman Book</div>
        <div class="val">${cert.patient.seamanBookOrId} (${cert.patient.nationality})</div>
      </div>
      <div>
        <div class="label">Rank / Vessel</div>
        <div class="val">${cert.patient.rankOrRole} | ${cert.patient.vesselOrCompany}</div>
      </div>
      <div>
        <div class="label">Issue Date</div>
        <div class="val">${cert.issueDate || 'Pending'}</div>
      </div>
      <div>
        <div class="label">Expiration Date</div>
        <div class="val">${cert.expiryDate || 'N/A'}</div>
      </div>
    </div>
    <div style="background: #f8fafc; padding: 16px; border-radius: 0px; border: 1px solid #e2e8f0; margin-bottom: 20px;">
      <div class="label">Medical Determination</div>
      <div style="font-size: 16px; font-weight: 900; color: #16a34a; margin-top: 4px;">
        ${cert.medicalReview?.fitnessOutcome ? cert.medicalReview.fitnessOutcome.replace(/_/g, ' ') : 'UNDER REVIEW'}
      </div>
      <p style="font-size: 12px; color: #475569; margin-top: 6px;">
        ${cert.medicalReview?.clinicalFindingsSummary || 'Clinical findings compliant with international standards.'}
      </p>
    </div>
    <div class="footer">
      <div>
        <div class="label">Accredited Medical Officer</div>
        <div class="val">${cert.medicalReview?.reviewerName || 'Dr. Elena Rostova, MD'}</div>
        <div style="font-size: 11px; color: #64748b;">License: ${cert.medicalReview?.reviewerLicense || 'IMO-MED-8492'}</div>
      </div>
      <div class="stamp-box">
        <div style="font-size: 10px; font-weight: 800; color: #0284c7;">OFFICIAL DIGITAL SEAL</div>
        <div style="font-size: 11px; font-weight: 900; color: #0369a1; margin-top: 4px;">NEXIS VERIFIED</div>
        <div style="font-size: 8px; color: #64748b; word-break: break-all; margin-top: 4px;">${cert.medicalReview?.digitalSignatureHash || '0x8f29c4ba773e21a009bcfa19e'}</div>
      </div>
    </div>
  </div>
</body>
</html>
    `;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Download Cryptographic Proof (JSON)
  const handleDownloadJSON = (cert: HealthCertificateRecord) => {
    const payload = {
      "@context": ["https://www.w3.org/2018/credentials/v1", "https://schema.nexis.health/v1"],
      id: `urn:uuid:${cert.id}`,
      type: ["VerifiableCredential", "HealthCertificateCredential", cert.type],
      issuer: {
        id: "did:nexis:authority:marine-health",
        name: cert.issuingAuthority
      },
      issuanceDate: cert.issueDate ? new Date(cert.issueDate).toISOString() : new Date().toISOString(),
      expirationDate: cert.expiryDate ? new Date(cert.expiryDate).toISOString() : undefined,
      credentialSubject: {
        id: `did:seafarer:${cert.patient.id}`,
        name: cert.patient.fullName,
        seamanBookNumber: cert.patient.seamanBookOrId,
        nationality: cert.patient.nationality,
        rank: cert.patient.rankOrRole,
        vessel: cert.patient.vesselOrCompany,
        fitnessDetermination: cert.medicalReview?.fitnessOutcome,
        vitals: cert.dataCollection.vitals,
        phygitalNfcTag: cert.dataCollection.phygitalSecurity?.nfcChipUid,
        cryptographicLedgerAnchor: cert.dataCollection.phygitalSecurity?.blockchainTx
      },
      proof: {
        type: "Ed25519Signature2020",
        created: new Date().toISOString(),
        verificationMethod: "did:nexis:authority:marine-health#key-1",
        proofPurpose: "assertionMethod",
        jws: cert.medicalReview?.digitalSignatureHash || "0x98f41029c7820bb1092a"
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cert.certificateNumber}-cryptographic-proof.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Submit New Request
  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const newCert: HealthCertificateRecord = {
      id: `cert-${Date.now()}`,
      certificateNumber: 
        newRequestForm.type === 'phyCheck' ? `MED-STCW-2026-${Math.floor(1000 + Math.random() * 9000)}` :
        newRequestForm.type === 'phygital' ? `PHYGITAL-PASS-2026-${Math.floor(1000 + Math.random() * 9000)}` :
        `LAB-REP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      type: newRequestForm.type,
      title: 
        newRequestForm.type === 'phyCheck' ? 'STCW International Maritime Medical Fitness Certificate' :
        newRequestForm.type === 'phygital' ? 'Sovereign Phygital Health Passport & Biometric Token' :
        'Comprehensive Maritime Toxicology & Clinical Pathology Panel',
      status: 'requested',
      requestDate: new Date().toISOString().split('T')[0],
      priority: newRequestForm.priority,
      purpose: newRequestForm.purpose,
      issuingAuthority: 'International Maritime Health Authority / NEXIS Global Clinical Board',
      patient: {
        id: `p-${Math.floor(1000 + Math.random() * 9000)}`,
        fullName: newRequestForm.fullName || 'Candidate Seafarer',
        dob: newRequestForm.dob,
        age: Number(newRequestForm.age) || 30,
        gender: newRequestForm.gender,
        nationality: newRequestForm.nationality,
        seamanBookOrId: newRequestForm.seamanBookOrId || `SB-${Math.floor(100000 + Math.random() * 900000)}`,
        rankOrRole: newRequestForm.rankOrRole,
        vesselOrCompany: newRequestForm.vesselOrCompany
      },
      dataCollection: {
        collectedAt: new Date().toISOString(),
        collectedBy: 'Registered Clinical Staff',
        vitals: {
          bloodPressure: '120/80',
          heartRate: 72,
          spo2: 99,
          tempCelsius: 36.6,
          bmi: 23.0,
          heightCm: 175,
          weightKg: 70,
          respiratoryRate: 15,
          fastingBloodSugarMgDl: 92
        }
      },
      medicalReview: {
        approved: false
      }
    };
    setCertificates([newCert, ...certificates]);
    setSelectedCert(newCert);
    setIsRequestModalOpen(false);
    // Switch to that subtab
    if (newRequestForm.type === 'phyCheck') handleTabChange('phyCheckCert');
    else if (newRequestForm.type === 'phygital') handleTabChange('phygitalCert');
    else handleTabChange('labTestReport');
  };

  // Approve and Certify
  const handleApproveCertificate = (certId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const expiryYear = new Date().getFullYear() + 2;
    const expiry = `${expiryYear}-${new Date().toISOString().slice(5, 10)}`;

    setCertificates(prev => prev.map(c => {
      if (c.id === certId) {
        return {
          ...c,
          status: 'certified',
          issueDate: today,
          expiryDate: expiry,
          medicalReview: {
            ...c.medicalReview,
            approved: true,
            reviewerName: user?.fullName || 'Dr. Elena Rostova, MD',
            reviewerRole: 'Chief Maritime Medical Examiner',
            reviewerLicense: 'IMO-MED-84920',
            reviewDate: new Date().toISOString(),
            fitnessOutcome: 'FIT_UNRESTRICTED',
            digitalSignatureHash: `0x${Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
            clinicalFindingsSummary: 'Seafarer passed physical examination with zero debilitating impairments.'
          }
        };
      }
      return c;
    }));

    if (selectedCert?.id === certId) {
      setSelectedCert(prev => prev ? {
        ...prev,
        status: 'certified',
        issueDate: today,
        expiryDate: expiry,
        medicalReview: {
          ...prev.medicalReview,
          approved: true,
          reviewerName: user?.fullName || 'Dr. Elena Rostova, MD',
          reviewerRole: 'Chief Maritime Medical Examiner',
          reviewerLicense: 'IMO-MED-84920',
          reviewDate: new Date().toISOString(),
          fitnessOutcome: 'FIT_UNRESTRICTED',
          digitalSignatureHash: `0x${Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
          clinicalFindingsSummary: 'Seafarer passed physical examination with zero debilitating impairments.'
        }
      } : null);
    }
    setIsReviewModalOpen(false);
  };

  return (
    <div className={`p-6 md:p-8 space-y-6 ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>
      
      {/* Toast Notification */}
      {copyNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-amber-500 text-slate-950 font-black px-4 py-2.5 rounded-none shadow-2xl flex items-center gap-2 border border-amber-400 animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4" />
          <span className="text-xs">{copyNotification}</span>
        </div>
      )}

      {/* Top Banner / Navigation Sub-Menu Bar */}
      <div className={`p-4 md:p-6 rounded-none border backdrop-blur-md transition-all duration-300 shadow-sm ${
        isDarkMode ? 'bg-slate-900/80 border-slate-800/80' : 'bg-white/90 border-slate-200/90'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-amber-500 uppercase tracking-widest mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>International Medical Regulatory Suite</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">Health Certificate Management</h2>
            <p className={`text-xs mt-1 max-w-2xl ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              End-to-end certification pipeline: physical assessments, verifiable cryptographic phygital passes, laboratory pathology validations, clinical sign-offs, and high-fidelity downloads and printing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setScannerInitialCertNumber(undefined);
                setIsVerifyModalOpen(true);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-none text-xs font-black transition-all border shadow-sm ${
                isDarkMode 
                  ? 'bg-slate-800/90 border-slate-700 text-slate-200 hover:bg-slate-700' 
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Camera className="w-4 h-4 text-amber-500" />
              <span>Scan QR / Verify</span>
            </button>

            <button
              onClick={() => {
                setNewRequestForm(prev => ({ ...prev, type: activeType }));
                setIsRequestModalOpen(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-none text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Request Certificate</span>
            </button>
          </div>
        </div>

        {/* 3 Explicit Sub-menus requested by the user */}
        <div className="mt-6 pt-5 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleTabChange('phyCheckCert')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-none font-black text-xs transition-all relative ${
              currentTab === 'phyCheckCert'
                ? (isDarkMode ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-sm' : 'bg-amber-500 text-white shadow-md shadow-amber-500/20')
                : (isDarkMode ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100')
            }`}
          >
            <Stethoscope className="w-4 h-4 shrink-0" />
            <span>PhyCheck & Certificate</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-none font-black ${
              currentTab === 'phyCheckCert' 
                ? (isDarkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-white/20 text-white') 
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}>
              {certificates.filter(c => c.type === 'phyCheck').length}
            </span>
          </button>

          <button
            onClick={() => handleTabChange('phygitalCert')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-none font-black text-xs transition-all relative ${
              currentTab === 'phygitalCert'
                ? (isDarkMode ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-sm' : 'bg-amber-500 text-white shadow-md shadow-amber-500/20')
                : (isDarkMode ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100')
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" />
            <span>Phygital Certificate</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-none font-black ${
              currentTab === 'phygitalCert' 
                ? (isDarkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-white/20 text-white') 
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}>
              {certificates.filter(c => c.type === 'phygital').length}
            </span>
          </button>

          <button
            onClick={() => handleTabChange('labTestReport')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-none font-black text-xs transition-all relative ${
              currentTab === 'labTestReport'
                ? (isDarkMode ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-sm' : 'bg-amber-500 text-white shadow-md shadow-amber-500/20')
                : (isDarkMode ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100')
            }`}
          >
            <FlaskConical className="w-4 h-4 shrink-0" />
            <span>Lab Test Report</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-none font-black ${
              currentTab === 'labTestReport' 
                ? (isDarkMode ? 'bg-amber-500/20 text-amber-300' : 'bg-white/20 text-white') 
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}>
              {certificates.filter(c => c.type === 'labReport').length}
            </span>
          </button>
        </div>
      </div>

      {/* Phygital Certificate Dedicated Camera QR Scanner Hero Banner */}
      {currentTab === 'phygitalCert' && (
        <div className={`p-4 md:p-5 rounded-none border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm relative overflow-hidden ${
          isDarkMode 
            ? 'bg-gradient-to-r from-amber-500/15 via-slate-900 to-emerald-500/10 border-amber-500/30' 
            : 'bg-gradient-to-r from-amber-50 via-white to-emerald-50/50 border-amber-200'
        }`}>
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-none bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner relative">
              <Camera className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm md:text-base font-black tracking-tight">
                  Phygital Health Certificate QR Scanner
                </h4>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-none bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Camera Permissions Active
                </span>
                <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                  Block #5104882
                </span>
              </div>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Instantly scan physical health passports, paper STCW certificates, or mobile NFC tokens with your camera to verify SHA-256 tamper-proof ledger authenticity.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                setScannerInitialCertNumber(undefined);
                setIsVerifyModalOpen(true);
              }}
              className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-none text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/25 transition-all transform active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <span>Launch Live QR Scanner</span>
            </button>
          </div>
        </div>
      )}

      {/* Overview Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total In Scope</span>
            <FileCheck className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black mt-2">{filteredCerts.length}</p>
          <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3 h-3" /> Active records in category
          </span>
        </div>

        <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Certified & Issued</span>
            <BadgeCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400">
            {filteredCerts.filter(c => c.status === 'certified').length}
          </p>
          <span className="text-[10px] text-slate-500 font-bold mt-1 block">Full legal validity & signed</span>
        </div>

        <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Awaiting Medical Review</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black mt-2 text-amber-500">
            {filteredCerts.filter(c => c.status === 'in_review' || c.status === 'data_collection').length}
          </p>
          <span className="text-[10px] text-amber-500/90 font-bold mt-1 block">Clinician review pipeline</span>
        </div>

        <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm`}>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Digital Hash Secured</span>
            <Lock className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-black mt-2 text-blue-500">100%</p>
          <span className="text-[10px] text-slate-500 font-bold mt-1 block">SHA-256 tamper-proof ledger</span>
        </div>
      </div>

      {/* Main Content Layout: List on Left, Comprehensive Certificate Workspace on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Column: Certificate Records & Filtering */}
        <div className="xl:col-span-5 space-y-4">
          <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'} shadow-sm space-y-3`}>
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Search certificate #, candidate, rank, vessel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-4 py-2 text-xs font-semibold rounded-none border focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition-all ${
                  isDarkMode 
                    ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500' 
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
                }`}
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(['ALL', 'certified', 'in_review', 'data_collection', 'requested'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-none text-[10px] font-black uppercase whitespace-nowrap transition-all ${
                    statusFilter === st
                      ? (isDarkMode ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-amber-500 text-white shadow-xs')
                      : (isDarkMode ? 'bg-slate-800/80 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Certificate Cards List */}
          <div className="space-y-3">
            {filteredCerts.length === 0 ? (
              <div className={`p-8 text-center rounded-none border border-dashed ${isDarkMode ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-bold">No certificates found matching criteria.</p>
                <button
                  onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); }}
                  className="mt-2 text-[11px] text-amber-500 font-bold hover:underline"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredCerts.map(cert => {
                const isSelected = selectedCert?.id === cert.id;
                return (
                  <div
                    key={cert.id}
                    onClick={() => setSelectedCert(cert)}
                    className={`p-4 rounded-none border cursor-pointer transition-all duration-200 relative group ${
                      isSelected
                        ? (isDarkMode ? 'bg-blue-950/30 border-amber-500/60 shadow-md ring-1 ring-amber-500/30' : 'bg-amber-50/50 border-amber-500/50 shadow-md')
                        : (isDarkMode ? 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-800/60' : 'bg-white border-slate-200/80 hover:bg-slate-50')
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-none ${
                            cert.status === 'certified' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' :
                            cert.status === 'in_review' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' :
                            'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                          }`}>
                            {cert.status.replace('_', ' ').toUpperCase()}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 font-bold">{cert.certificateNumber}</span>
                        </div>
                        <h4 className="text-sm font-black mt-1.5">{cert.patient.fullName}</h4>
                        <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {cert.patient.rankOrRole} • {cert.patient.vesselOrCompany}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-none ${
                          cert.priority === 'EMERGENCY' ? 'bg-rose-500/10 text-rose-500' :
                          cert.priority === 'EXPEDITED' ? 'bg-amber-500/10 text-amber-500' :
                          'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {cert.priority}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-2">
                          Req: {cert.requestDate}
                        </div>
                      </div>
                    </div>

                    {/* Quick Indicator bar */}
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 truncate max-w-[200px]">{cert.purpose}</span>
                      <div className="flex items-center gap-1 text-amber-500 font-bold">
                        <span>Inspect</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Certificate Deep Inspection, Reviews, Data Collection & Downloads/Print */}
        <div className="xl:col-span-7">
          {selectedCert ? (
            <div className={`rounded-none border ${isDarkMode ? 'bg-slate-900/70 border-slate-800' : 'bg-white border-slate-200'} shadow-lg overflow-hidden`}>
              
              {/* Certificate Header Action Bar */}
              <div className={`p-6 border-b flex flex-wrap items-center justify-between gap-4 ${isDarkMode ? 'border-slate-800 bg-slate-950/40' : 'border-slate-100 bg-slate-50/70'}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-black text-amber-500 uppercase tracking-widest">{selectedCert.certificateNumber}</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-none ${
                      selectedCert.status === 'certified' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                      {selectedCert.status.toUpperCase().replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-lg font-black mt-1">{selectedCert.title}</h3>
                </div>

                {/* Print & Download Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleDownloadHTML(selectedCert)}
                    title="Download Official Certificate Document (HTML/PDF)"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-none text-xs font-black transition-all border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200' : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700 shadow-xs'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 text-blue-500" />
                    <span>Download Doc</span>
                  </button>

                  <button
                    onClick={() => handleDownloadJSON(selectedCert)}
                    title="Download Cryptographic JSON-LD Proof"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-none text-xs font-black transition-all border ${
                      isDarkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200' : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700 shadow-xs'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Proof (.json)</span>
                  </button>

                  <button
                    onClick={() => setIsPrintModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-none text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20 transition-all"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Certificate</span>
                  </button>
                </div>
              </div>

              {/* 4 Pillars Tab-style sections for the selected certificate:
                  1. Candidate & Certificate Info
                  2. Data Collection
                  3. Medical Review
                  4. Phygital Security & Verification
              */}
              <div className="p-6 space-y-6">

                {/* Pillar 1: Candidate & Certificate Metadata */}
                <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-none bg-slate-800 flex items-center justify-center text-white font-black text-sm shrink-0 border border-white/10 shadow-md">
                        {selectedCert.patient.photoUrl ? (
                          <img src={selectedCert.patient.photoUrl} alt={selectedCert.patient.fullName} className="w-full h-full object-cover rounded-none" />
                        ) : (
                          selectedCert.patient.fullName.split(' ').map(n => n[0]).join('')
                        )}
                      </div>
                      <div>
                        <h4 className="text-base font-black">{selectedCert.patient.fullName}</h4>
                        <p className="text-xs text-slate-400">
                          {selectedCert.patient.rankOrRole} • {selectedCert.patient.vesselOrCompany}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                          ID: {selectedCert.patient.seamanBookOrId} ({selectedCert.patient.nationality})
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right text-xs">
                      <div className="text-slate-400">Issuing Authority:</div>
                      <div className="font-bold text-slate-200">{selectedCert.issuingAuthority}</div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Validity: {selectedCert.issueDate || 'Pending'} to {selectedCert.expiryDate || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pillar 2: Data Collection Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-amber-500" />
                      <h4 className="text-sm font-black uppercase tracking-wider">Clinical Data Collection</h4>
                    </div>
                    <button
                      onClick={() => setIsDataCollectionModalOpen(true)}
                      className="text-xs font-bold text-amber-500 hover:underline flex items-center gap-1"
                    >
                      <span>Update Readings</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Vitals Summary Grid */}
                  {selectedCert.dataCollection?.vitals && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className={`p-3 rounded-none border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Blood Pressure</div>
                        <div className="text-base font-black mt-1 text-emerald-500">{selectedCert.dataCollection.vitals.bloodPressure}</div>
                        <div className="text-[9px] text-slate-400">mmHg (Normal)</div>
                      </div>

                      <div className={`p-3 rounded-none border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Heart Rate</div>
                        <div className="text-base font-black mt-1">{selectedCert.dataCollection.vitals.heartRate} <span className="text-xs font-normal">bpm</span></div>
                        <div className="text-[9px] text-slate-400">Resting pulse</div>
                      </div>

                      <div className={`p-3 rounded-none border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Oxygen Saturation</div>
                        <div className="text-base font-black mt-1 text-blue-500">{selectedCert.dataCollection.vitals.spo2}%</div>
                        <div className="text-[9px] text-slate-400">SpO2 Ambient</div>
                      </div>

                      <div className={`p-3 rounded-none border ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">BMI / Weight</div>
                        <div className="text-base font-black mt-1">{selectedCert.dataCollection.vitals.bmi}</div>
                        <div className="text-[9px] text-slate-400">{selectedCert.dataCollection.vitals.weightKg} kg / {selectedCert.dataCollection.vitals.heightCm} cm</div>
                      </div>
                    </div>
                  )}

                  {/* Physical Exam Specific Findings if PhyCheck */}
                  {selectedCert.dataCollection?.physicalExam && (
                    <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'} space-y-2`}>
                      <div className="text-xs font-black uppercase tracking-wider text-slate-400">Physical Exam Criteria (ILO/WHO Maritime)</div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs pt-1">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Visual Acuity R/L:</span>
                          <span className="font-bold">{selectedCert.dataCollection.physicalExam.visualAcuityRight} / {selectedCert.dataCollection.physicalExam.visualAcuityLeft}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Color Vision:</span>
                          <span className="font-bold text-emerald-500">{selectedCert.dataCollection.physicalExam.colorVision}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Audiometry:</span>
                          <span className="font-bold">{selectedCert.dataCollection.physicalExam.hearingAcuity}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Cardiovascular:</span>
                          <span className="font-bold">{selectedCert.dataCollection.physicalExam.cardiovascular}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Musculoskeletal:</span>
                          <span className="font-bold">{selectedCert.dataCollection.physicalExam.musculoskeletal}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Dental Fitness:</span>
                          <span className="font-bold">{selectedCert.dataCollection.physicalExam.dentalFitness}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Lab Test Panels if Lab Report */}
                  {selectedCert.dataCollection?.labPanels && selectedCert.dataCollection.labPanels.length > 0 && (
                    <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'} space-y-2`}>
                      <div className="text-xs font-black uppercase tracking-wider text-slate-400">Diagnostic Laboratory Results</div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className={`border-b text-[10px] uppercase ${isDarkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                              <th className="py-2">Test Name</th>
                              <th className="py-2">Observed Result</th>
                              <th className="py-2">Reference Range</th>
                              <th className="py-2 text-right">Flag</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {selectedCert.dataCollection.labPanels.map((lp, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                                <td className="py-2 font-bold">{lp.testName}</td>
                                <td className="py-2 font-mono font-black">{lp.result} {lp.unit}</td>
                                <td className="py-2 text-slate-400">{lp.referenceRange}</td>
                                <td className="py-2 text-right">
                                  <span className={`px-2 py-0.5 rounded-none text-[10px] font-black ${
                                    lp.flag === 'NORMAL' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                                  }`}>
                                    {lp.flag}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Phygital Security specifics if Phygital */}
                  {selectedCert.dataCollection?.phygitalSecurity && (
                    <div className={`p-4 rounded-none border ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-slate-200'} space-y-3`}>
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-black uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                          <Cpu className="w-4 h-4" />
                          <span>Phygital Cryptographic Ledger Token</span>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-none font-black">
                          Block #{selectedCert.dataCollection.phygitalSecurity.ledgerBlockHeight}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className={`p-3 rounded-none ${isDarkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                          <div className="text-[10px] text-slate-400 font-bold uppercase">NFC Chip UID</div>
                          <div className="font-mono font-bold text-amber-400 mt-0.5">{selectedCert.dataCollection.phygitalSecurity.nfcChipUid}</div>
                        </div>
                        <div className={`p-3 rounded-none ${isDarkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Biometric Match Token</div>
                          <div className="font-mono font-bold text-blue-400 mt-0.5 truncate">{selectedCert.dataCollection.phygitalSecurity.biometricHash}</div>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">SHA-256 Tamper Proof Hash</div>
                        <div className="flex items-center justify-between p-2 rounded-none font-mono text-[11px] bg-slate-950 text-slate-300 border border-slate-800 mt-1">
                          <span className="truncate mr-2">{selectedCert.dataCollection.phygitalSecurity.cryptographicHash}</span>
                          <button
                            onClick={() => handleCopy(selectedCert.dataCollection?.phygitalSecurity?.cryptographicHash || '', 'Cryptographic Hash')}
                            className="text-amber-500 hover:text-amber-400 shrink-0"
                            title="Copy Hash"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Scannable QR Code & Camera Scanner Trigger */}
                      <div className={`p-3 rounded-none flex flex-col sm:flex-row items-center justify-between gap-3 border ${
                        isDarkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}>
                        <div className="flex items-center gap-3">
                          <CertificateQrCode
                            value={selectedCert.dataCollection.phygitalSecurity.qrVerificationUrl || selectedCert.certificateNumber}
                            size={68}
                            className="bg-white p-1 rounded-none border border-slate-200 shrink-0"
                          />
                          <div>
                            <span className="text-[10px] font-black uppercase text-amber-500 block flex items-center gap-1">
                              <QrCode className="w-3 h-3" /> W3C Verifiable QR Proof
                            </span>
                            <span className="font-mono text-[11px] text-slate-300 font-bold block truncate max-w-[200px] mt-0.5">
                              {selectedCert.dataCollection.phygitalSecurity.qrVerificationUrl}
                            </span>
                            <span className="text-[9px] text-slate-400 block mt-0.5">
                              Cryptographically anchored to Seafarer NFC Hardware UID
                            </span>
                          </div>
                        </div>

                        <div className="flex sm:flex-col gap-1.5 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={() => {
                              setScannerInitialCertNumber(selectedCert.certificateNumber);
                              setIsVerifyModalOpen(true);
                            }}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-none text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm transition-all"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>Scan with Camera</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCopy(selectedCert.dataCollection?.phygitalSecurity?.qrVerificationUrl || '', 'QR Verification Link')}
                            className={`flex-1 sm:flex-none flex items-center justify-center gap-1 px-3 py-1 rounded-none text-[10px] font-bold border transition-all ${
                              isDarkMode ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <Copy className="w-3 h-3 text-amber-500" />
                            <span>Copy URL</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Pillar 3: Medical Review & Sign-off Console */}
                <div className={`p-5 rounded-none border ${
                  selectedCert.medicalReview?.approved 
                    ? (isDarkMode ? 'bg-emerald-950/20 border-emerald-900/50' : 'bg-emerald-50/50 border-emerald-200')
                    : (isDarkMode ? 'bg-amber-950/20 border-amber-900/50' : 'bg-amber-50/50 border-amber-200')
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-emerald-500" />
                      <h4 className="text-sm font-black uppercase tracking-wider">Medical Review & Accreditation</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      {selectedCert.medicalReview?.approved ? (
                        <span className="flex items-center gap-1 text-xs font-black text-emerald-500">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approved & Signed</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => setIsReviewModalOpen(true)}
                          className="px-3 py-1.5 rounded-none text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm transition-all"
                        >
                          Review & Sign
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Accredited Examiner:</span>
                      <span className="font-bold">{selectedCert.medicalReview?.reviewerName || 'Pending Assignment'}</span>
                      <span className="text-[11px] text-slate-400 block">{selectedCert.medicalReview?.reviewerRole} (Lic: {selectedCert.medicalReview?.reviewerLicense || 'N/A'})</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">Fitness Determination:</span>
                      <span className="font-black text-sm text-emerald-500">
                        {selectedCert.medicalReview?.fitnessOutcome ? selectedCert.medicalReview.fitnessOutcome.replace(/_/g, ' ') : 'UNDER CLINICAL REVIEW'}
                      </span>
                    </div>
                  </div>

                  {selectedCert.medicalReview?.clinicalFindingsSummary && (
                    <p className="mt-3 text-xs text-slate-300 italic bg-black/20 p-2.5 rounded-none">
                      "{selectedCert.medicalReview.clinicalFindingsSummary}"
                    </p>
                  )}

                  {selectedCert.medicalReview?.digitalSignatureHash && (
                    <div className="mt-3 pt-2 text-[10px] text-slate-400 flex items-center justify-between font-mono">
                      <span>Digital Sign Hash: {selectedCert.medicalReview.digitalSignatureHash.slice(0, 24)}...</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Check className="w-3 h-3" /> Authenticated
                      </span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          ) : (
            <div className={`p-12 text-center rounded-none border border-dashed ${isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
              <FileText className="w-12 h-12 mx-auto text-slate-400 mb-3" />
              <h4 className="text-base font-bold">Select a Certificate</h4>
              <p className="text-xs text-slate-400 mt-1">Choose a certificate from the list on the left to inspect, collect clinical data, sign review, or trigger print and downloads.</p>
            </div>
          )}
        </div>

      </div>

      {/* ========================================================= */}
      {/* MODAL: Request New Certificate                            */}
      {/* ========================================================= */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-xl p-6 rounded-none border shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-4 mb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-black">Request New Health Certificate</h3>
              </div>
              <button onClick={() => setIsRequestModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-4 text-xs">
              {/* Certificate Type Selection */}
              <div>
                <label className="block font-black uppercase text-[10px] text-slate-400 mb-1.5">Certificate Category</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'phyCheck', label: 'PhyCheck & Cert', icon: Stethoscope },
                    { id: 'phygital', label: 'Phygital Cert', icon: Cpu },
                    { id: 'labReport', label: 'Lab Test Report', icon: FlaskConical }
                  ].map(c => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setNewRequestForm(prev => ({ ...prev, type: c.id as CertificateType }))}
                      className={`p-3 rounded-none border text-center font-bold flex flex-col items-center gap-1.5 transition-all ${
                        newRequestForm.type === c.id 
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md' 
                          : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <c.icon className="w-4 h-4" />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Candidate Info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Capt. Michael Adams"
                    value={newRequestForm.fullName}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Passport / Seaman Book #</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SB-SG-881902"
                    value={newRequestForm.seamanBookOrId}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, seamanBookOrId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={newRequestForm.dob}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, dob: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Nationality</label>
                  <input
                    type="text"
                    value={newRequestForm.nationality}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, nationality: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Gender</label>
                  <select
                    value={newRequestForm.gender}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, gender: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Rank / Position</label>
                  <input
                    type="text"
                    placeholder="e.g. Chief Mate"
                    value={newRequestForm.rankOrRole}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, rankOrRole: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-400 mb-1">Vessel or Company</label>
                  <input
                    type="text"
                    placeholder="e.g. NEXIS Voyager (IMO 9876543)"
                    value={newRequestForm.vesselOrCompany}
                    onChange={(e) => setNewRequestForm(prev => ({ ...prev, vesselOrCompany: e.target.value }))}
                    className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-400 mb-1">Examination Purpose / Legal Scope</label>
                <input
                  type="text"
                  placeholder="e.g. STCW Reg. I/9 Biennial Medical Examination"
                  value={newRequestForm.purpose}
                  onChange={(e) => setNewRequestForm(prev => ({ ...prev, purpose: e.target.value }))}
                  className="w-full px-3 py-2 rounded-none border bg-slate-800/50 border-slate-700 font-bold"
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2 rounded-none text-slate-400 hover:text-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-none bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-500/20"
                >
                  Create & Initiate Data Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: Medical Review & Sign-off                         */}
      {/* ========================================================= */}
      {isReviewModalOpen && selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-lg p-6 rounded-none border shadow-2xl ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-4 mb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-emerald-500" />
                <h3 className="text-lg font-black">Medical Review & Certification Sign-Off</h3>
              </div>
              <button onClick={() => setIsReviewModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-none bg-slate-800/50 border border-slate-700">
                <div className="font-bold text-slate-300">Candidate: {selectedCert.patient.fullName}</div>
                <div className="text-slate-400 text-[11px]">{selectedCert.title} ({selectedCert.certificateNumber})</div>
              </div>

              <div>
                <label className="block font-black text-slate-400 uppercase text-[10px] mb-1">Fitness Determination</label>
                <select className="w-full px-3 py-2 rounded-none border bg-slate-800 border-slate-700 font-bold text-emerald-400">
                  <option value="FIT_UNRESTRICTED">FIT FOR DUTY (Without Limitations)</option>
                  <option value="FIT_WITH_LIMITATIONS">FIT WITH RESTRICTIONS (e.g. Corrective Lenses)</option>
                  <option value="TEMPORARILY_UNFIT">TEMPORARILY UNFIT (Pending Re-check)</option>
                </select>
              </div>

              <div>
                <label className="block font-black text-slate-400 uppercase text-[10px] mb-1">Clinical Observation Notes</label>
                <textarea 
                  rows={3} 
                  defaultValue="All physical parameters, vision acuity, audiometry, and organ system assessments comply with International Maritime Health standards." 
                  className="w-full px-3 py-2 rounded-none border bg-slate-800 border-slate-700 text-slate-200" 
                />
              </div>

              <div className="p-3 rounded-none border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-[11px] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>By signing, you confirm that this examination adheres to ILO/WHO guidelines and affix an irreversible cryptographic signature.</span>
              </div>

              <div className="flex items-center justify-between pt-4 border-t dark:border-slate-800">
                <button
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-4 py-2 rounded-none text-slate-400 hover:text-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleApproveCertificate(selectedCert.id)}
                  className="px-6 py-2 rounded-none bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Affix Signature & Certify</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: Update Clinical Data Collection Readings          */}
      {/* ========================================================= */}
      {isDataCollectionModalOpen && selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-lg p-6 rounded-none border shadow-2xl ${
            isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-4 mb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-black">Data Collection: Clinical Vitals</h3>
              </div>
              <button onClick={() => setIsDataCollectionModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Blood Pressure (mmHg)</label>
                  <input 
                    type="text" 
                    defaultValue={selectedCert.dataCollection.vitals?.bloodPressure || '120/80'} 
                    className="w-full px-3 py-2 rounded-none border bg-slate-800 border-slate-700 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Heart Rate (bpm)</label>
                  <input 
                    type="number" 
                    defaultValue={selectedCert.dataCollection.vitals?.heartRate || 72} 
                    className="w-full px-3 py-2 rounded-none border bg-slate-800 border-slate-700 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">SpO2 Ambient (%)</label>
                  <input 
                    type="number" 
                    defaultValue={selectedCert.dataCollection.vitals?.spo2 || 99} 
                    className="w-full px-3 py-2 rounded-none border bg-slate-800 border-slate-700 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Temperature (°C)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    defaultValue={selectedCert.dataCollection.vitals?.tempCelsius || 36.6} 
                    className="w-full px-3 py-2 rounded-none border bg-slate-800 border-slate-700 font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t dark:border-slate-800">
                <button
                  onClick={() => setIsDataCollectionModalOpen(false)}
                  className="px-4 py-2 rounded-none text-slate-400 font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setCertificates(prev => prev.map(c => c.id === selectedCert.id ? {
                      ...c,
                      status: c.status === 'requested' ? 'in_review' : c.status
                    } : c));
                    setIsDataCollectionModalOpen(false);
                    setCopyNotification('Clinical readings updated successfully!');
                    setTimeout(() => setCopyNotification(null), 3000);
                  }}
                  className="px-6 py-2 rounded-none bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-md"
                >
                  Save Vitals & Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: Full Print Preview & Print Execution Dialog       */}
      {/* ========================================================= */}
      {isPrintModalOpen && selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-3xl max-h-[92vh] flex flex-col bg-slate-900 rounded-none border border-slate-700 shadow-2xl overflow-hidden">
            
            {/* Toolbar */}
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-black text-white">Print Preview - {selectedCert.certificateNumber}</h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-none text-xs font-black bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Send to Printer / Save PDF</span>
                </button>
                <button
                  onClick={() => setIsPrintModalOpen(false)}
                  className="p-1.5 rounded-none text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Document Canvas */}
            <div className="p-6 md:p-8 overflow-y-auto flex justify-center bg-slate-800/40">
              <div id="printable-certificate" className="w-full max-w-2xl bg-white text-slate-900 p-8 rounded-none shadow-2xl border-4 border-double border-sky-800 relative select-text">
                
                {/* Security Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 rotate-[-25deg]">
                  <span className="text-8xl font-black text-sky-900">NEXIS OFFICIAL</span>
                </div>

                {/* Header */}
                <div className="text-center border-b-2 border-slate-300 pb-4 mb-6">
                  <div className="text-[11px] font-black tracking-[0.25em] text-sky-800 uppercase">
                    International Maritime Health & Safety Administration
                  </div>
                  <h1 className="text-xl font-black uppercase text-slate-900 mt-1">
                    {selectedCert.title}
                  </h1>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">
                    CERTIFICATE ID: <span className="font-bold text-slate-800">{selectedCert.certificateNumber}</span>
                  </p>
                  <div className="mt-2">
                    <span className="inline-block px-3 py-0.5 rounded-none text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                      {selectedCert.status === 'certified' ? 'OFFICIALLY VALID & CERTIFIED' : 'PENDING FINAL SIGN-OFF'}
                    </span>
                  </div>
                </div>

                {/* Seafarer / Subject Details Table */}
                <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-xs mb-6">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Candidate Full Name:</span>
                    <span className="text-sm font-black text-slate-900">{selectedCert.patient.fullName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Date of Birth & Age:</span>
                    <span className="font-bold">{selectedCert.patient.dob} ({selectedCert.patient.age} years)</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Seaman Book / Passport ID:</span>
                    <span className="font-mono font-bold">{selectedCert.patient.seamanBookOrId}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Rank / Assigned Vessel:</span>
                    <span className="font-bold">{selectedCert.patient.rankOrRole} | {selectedCert.patient.vesselOrCompany}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Date of Examination:</span>
                    <span className="font-bold">{selectedCert.issueDate || selectedCert.requestDate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Expiration Date:</span>
                    <span className="font-bold">{selectedCert.expiryDate || 'N/A'}</span>
                  </div>
                </div>

                {/* Vitals Summary Box */}
                {selectedCert.dataCollection?.vitals && (
                  <div className="bg-slate-50 p-4 rounded-none border border-slate-200 mb-6 text-xs">
                    <div className="text-[10px] font-black uppercase text-slate-500 mb-2">Physiological Telemetry & Vitals at Examination</div>
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">BP (mmHg)</span>
                        <span className="font-black text-sm">{selectedCert.dataCollection.vitals.bloodPressure}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">Heart Rate</span>
                        <span className="font-black text-sm">{selectedCert.dataCollection.vitals.heartRate} bpm</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">SpO2</span>
                        <span className="font-black text-sm text-sky-700">{selectedCert.dataCollection.vitals.spo2}%</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase block">BMI / Temp</span>
                        <span className="font-black text-sm">{selectedCert.dataCollection.vitals.bmi} ({selectedCert.dataCollection.vitals.tempCelsius}°C)</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Medical Assessment Ruling */}
                <div className="bg-sky-50/60 p-4 rounded-none border border-sky-200 mb-6 text-xs">
                  <div className="text-[10px] font-black uppercase text-sky-800">Medical Fitness Attestation</div>
                  <div className="text-base font-black text-emerald-700 mt-1">
                    {selectedCert.medicalReview?.fitnessOutcome ? selectedCert.medicalReview.fitnessOutcome.replace(/_/g, ' ') : 'FIT FOR SEA SERVICE'}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    {selectedCert.medicalReview?.clinicalFindingsSummary || 'This is to certify that the seafarer has been examined in accordance with the International Convention on Standards of Training, Certification and Watchkeeping for Seafarers (STCW).'}
                  </p>
                </div>

                {/* Signatures, QR Code & Seal */}
                <div className="border-t-2 border-slate-300 pt-4 flex items-end justify-between">
                  <div className="text-xs">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Authorized Medical Examiner:</div>
                    <div className="font-black text-slate-900 mt-1">{selectedCert.medicalReview?.reviewerName || 'Dr. Elena Rostova, MD, FRCPath'}</div>
                    <div className="text-[11px] text-slate-500">License: {selectedCert.medicalReview?.reviewerLicense || 'IMO-MED-84920'}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <CertificateQrCode
                        value={selectedCert.dataCollection?.phygitalSecurity?.qrVerificationUrl || `https://verify.nexis.health/cert/${selectedCert.certificateNumber}`}
                        size={64}
                        darkColor="#0369a1"
                        lightColor="#ffffff"
                        className="border border-sky-300 p-0.5 bg-white mx-auto"
                      />
                      <span className="text-[8px] font-mono text-slate-500 mt-0.5 block">SCAN TO VERIFY</span>
                    </div>

                    <div className="text-center">
                      <div className="border-2 border-dashed border-sky-700 p-2.5 rounded-none bg-sky-50 text-[10px] font-black text-sky-900">
                        <div>NEXIS GLOBAL SEAL</div>
                        <div className="text-[8px] font-mono text-slate-500 mt-0.5">HASH: {selectedCert.medicalReview?.digitalSignatureHash?.slice(0, 16) || '0x8f29c4ba77'}</div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: Live Camera QR Scanner & Authenticity Verification */}
      {/* ========================================================= */}
      {isVerifyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl my-auto">
            <PhygitalQrScanner
              isDarkMode={isDarkMode}
              certificates={certificates}
              initialCertNumber={scannerInitialCertNumber}
              onSelectCertificate={(cert) => {
                setSelectedCert(cert);
                if (cert.type === 'phyCheck') handleTabChange('phyCheckCert');
                else if (cert.type === 'phygital') handleTabChange('phygitalCert');
                else if (cert.type === 'labReport') handleTabChange('labTestReport');
                setIsVerifyModalOpen(false);
              }}
              onPrintCertificate={(cert) => {
                setSelectedCert(cert);
                setIsVerifyModalOpen(false);
                setIsPrintModalOpen(true);
              }}
              onClose={() => setIsVerifyModalOpen(false)}
            />
          </div>
        </div>
      )}

    </div>
  );
};
export default HealthCertificateManager;
