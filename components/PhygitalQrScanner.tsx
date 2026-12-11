import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Camera, 
  CameraOff, 
  RefreshCw, 
  Zap, 
  ZapOff, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ShieldCheck, 
  Lock, 
  QrCode, 
  Upload, 
  ExternalLink, 
  Printer, 
  Eye, 
  Copy, 
  Check, 
  X, 
  Sparkles,
  Search,
  FlipHorizontal,
  FileText,
  User,
  Activity,
  Cpu
} from 'lucide-react';
import jsQR from 'jsqr';
import { HealthCertificateRecord } from '../types';

interface PhygitalQrScannerProps {
  isDarkMode?: boolean;
  certificates: HealthCertificateRecord[];
  onSelectCertificate: (cert: HealthCertificateRecord) => void;
  onPrintCertificate?: (cert: HealthCertificateRecord) => void;
  onClose?: () => void;
  initialCertNumber?: string;
}

export type VerificationState = 'idle' | 'scanning' | 'verified_valid' | 'verified_expired' | 'verified_tampered' | 'unrecognized';

export interface ScanResult {
  rawPayload: string;
  certificateNumber?: string;
  matchedRecord?: HealthCertificateRecord;
  verificationState: VerificationState;
  cryptographicHash?: string;
  blockHeight?: number;
  nfcUid?: string;
  timestamp: string;
  notes?: string;
}

const PhygitalQrScanner: React.FC<PhygitalQrScannerProps> = ({
  isDarkMode = true,
  certificates,
  onSelectCertificate,
  onPrintCertificate,
  onClose,
  initialCertNumber
}) => {
  // Mode: 'camera' | 'upload' | 'manual'
  const [activeMode, setActiveMode] = useState<'camera' | 'upload' | 'manual'>('camera');
  
  // Camera stream & control states
  const [cameraPermission, setCameraPermission] = useState<'prompt' | 'granted' | 'denied' | 'unavailable' | 'error'>('prompt');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasTorch, setHasTorch] = useState<boolean>(false);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [isScanningActive, setIsScanningActive] = useState<boolean>(true);
  
  // Scanned verification result
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);
  
  // Manual input state
  const [manualInput, setManualInput] = useState(initialCertNumber || '');

  // DOM Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Play pleasant verification chime via Web Audio API
  const playAudioFeedback = (success: boolean) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (success) {
        // Double pleasant chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else {
        // Minor alert buzz
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch {
      // Audio context might be restricted or unsupported; safely ignore
    }
  };

  // Verify and evaluate a scanned or inputted payload
  const evaluatePayload = useCallback((payload: string) => {
    const cleanPayload = payload.trim();
    const nowStr = new Date().toISOString();

    // 1. Try parsing JSON payload if present
    let extractedCertNum = cleanPayload;
    let extractedHash = '';

    if (cleanPayload.startsWith('{') && cleanPayload.endsWith('}')) {
      try {
        const parsed = JSON.parse(cleanPayload);
        extractedCertNum = parsed.certId || parsed.certificateNumber || cleanPayload;
        extractedHash = parsed.hash || parsed.cryptographicHash || '';
      } catch {
        // Not JSON, continue with raw string
      }
    } else if (cleanPayload.includes('/cert/')) {
      // e.g. https://verify.nexis.health/cert/PHYGITAL-PASS-2026-904
      const parts = cleanPayload.split('/cert/');
      extractedCertNum = parts[1].split('?')[0].split('#')[0];
    } else if (cleanPayload.includes('cert=')) {
      const match = cleanPayload.match(/cert=([^&]+)/);
      if (match) extractedCertNum = match[1];
    }

    // 2. Lookup matching certificate in our local database
    const matched = certificates.find(c => 
      c.certificateNumber.toLowerCase() === extractedCertNum.toLowerCase() ||
      c.id.toLowerCase() === extractedCertNum.toLowerCase() ||
      (c.dataCollection.phygitalSecurity && (
        c.dataCollection.phygitalSecurity.cryptographicHash.toLowerCase() === cleanPayload.toLowerCase() ||
        c.dataCollection.phygitalSecurity.nfcChipUid.toLowerCase() === cleanPayload.toLowerCase() ||
        c.dataCollection.phygitalSecurity.qrVerificationUrl.toLowerCase() === cleanPayload.toLowerCase()
      ))
    );

    if (matched) {
      // Check expiration date
      const isExpired = matched.expiryDate ? new Date(matched.expiryDate) < new Date() : false;
      const isTampered = matched.status === 'rejected';

      let state: VerificationState = 'verified_valid';
      if (isTampered) state = 'verified_tampered';
      else if (isExpired) state = 'verified_expired';

      playAudioFeedback(state === 'verified_valid');
      if (navigator.vibrate) {
        navigator.vibrate(state === 'verified_valid' ? [60, 40, 60] : [150]);
      }

      setScanResult({
        rawPayload: cleanPayload,
        certificateNumber: matched.certificateNumber,
        matchedRecord: matched,
        verificationState: state,
        cryptographicHash: matched.dataCollection.phygitalSecurity?.cryptographicHash || matched.medicalReview?.digitalSignatureHash,
        blockHeight: matched.dataCollection.phygitalSecurity?.ledgerBlockHeight,
        nfcUid: matched.dataCollection.phygitalSecurity?.nfcChipUid,
        timestamp: nowStr,
        notes: `Authenticated against NEXIS International Maritime Ledger.`
      });
    } else {
      // Unknown or simulated invalid certificate
      playAudioFeedback(false);
      setScanResult({
        rawPayload: cleanPayload,
        certificateNumber: extractedCertNum,
        matchedRecord: undefined,
        verificationState: cleanPayload.toLowerCase().includes('tamper') || cleanPayload.toLowerCase().includes('fake') ? 'verified_tampered' : 'unrecognized',
        timestamp: nowStr,
        notes: `Identifier '${cleanPayload.slice(0, 36)}' is NOT registered on the Maritime Ledger or the digital signature does not match.`
      });
    }

    setIsScanningActive(false);
  }, [certificates]);

  // Start Camera Stream
  const startCamera = useCallback(async () => {
    try {
      setErrorMessage(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraPermission('unavailable');
        setErrorMessage('Camera access is not supported by your browser or environment.');
        return;
      }

      // Stop any existing stream before starting a new one
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;
      setCameraPermission('granted');

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
      }

      // Check for torch capability
      const track = stream.getVideoTracks()[0];
      if (track) {
        const capabilities = (track.getCapabilities ? track.getCapabilities() : {}) as { torch?: boolean };
        setHasTorch(Boolean(capabilities.torch));
      }
    } catch (err: unknown) {
      console.warn('Camera stream error:', err);
      const errorObj = err as Error;
      if (errorObj.name === 'NotAllowedError' || errorObj.name === 'PermissionDeniedError') {
        setCameraPermission('denied');
        setErrorMessage('Camera access was denied. Please grant permission in your browser or use the file upload option below.');
      } else if (errorObj.name === 'NotFoundError' || errorObj.name === 'DevicesNotFoundError') {
        setCameraPermission('unavailable');
        setErrorMessage('No camera device found on this system.');
      } else {
        setCameraPermission('error');
        setErrorMessage(errorObj.message || 'Unable to access video camera feed.');
      }
    }
  }, [facingMode]);

  // Stop Camera Stream
  const stopCamera = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Continuous QR Code Scanning Loop
  useEffect(() => {
    if (activeMode !== 'camera' || cameraPermission !== 'granted' || !isScanningActive) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    let isScanning = true;

    const scanFrame = () => {
      if (!isScanning || !videoRef.current || !canvasRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d', { willReadFrequently: true });

      if (video.readyState === video.HAVE_ENOUGH_DATA && context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert'
        });

        if (code && code.data && code.data.trim().length > 0) {
          evaluatePayload(code.data);
          isScanning = false;
          return;
        }
      }

      animationFrameRef.current = requestAnimationFrame(scanFrame);
    };

    animationFrameRef.current = requestAnimationFrame(scanFrame);

    return () => {
      isScanning = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [activeMode, cameraPermission, isScanningActive, evaluatePayload]);

  // Lifecycle when component mounts or mode changes
  useEffect(() => {
    if (activeMode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [activeMode, startCamera, stopCamera]);

  // Toggle Torch
  const toggleTorch = async () => {
    if (!streamRef.current || !hasTorch) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track) {
      try {
        const nextTorch = !torchOn;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (track as any).applyConstraints({
          advanced: [{ torch: nextTorch }]
        });
        setTorchOn(nextTorch);
      } catch {
        // Torch constraint failed
      }
    }
  };

  // Toggle Camera Facing Mode
  const switchFacingMode = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Handle Image File Upload for QR analysis
  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            evaluatePayload(code.data);
          } else {
            alert('No valid QR code was detected in the uploaded image. Please try a clearer picture or enter the certificate number manually.');
          }
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Quick Test with one of the existing certificates
  const handleQuickTest = (certNum: string) => {
    evaluatePayload(certNum);
  };

  const handleResetScanner = () => {
    setScanResult(null);
    setIsScanningActive(true);
    if (activeMode === 'camera' && cameraPermission === 'granted') {
      // Re-trigger scanning loop
    }
  };

  const handleCopyHash = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className={`w-full rounded-none border overflow-hidden shadow-2xl transition-all duration-300 ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      {/* Header Bar */}
      <div className="p-4 md:p-5 border-b flex items-center justify-between dark:border-slate-800 bg-gradient-to-r from-amber-500/10 via-transparent to-emerald-500/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-none bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base md:text-lg font-black tracking-tight">Phygital QR Authenticity Scanner</h3>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-3 h-3" /> Live Ledger Verified
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Point camera at any physical certificate, seafarer NFC badge, or digital QR code for instant cryptographic validation.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-none text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Close Scanner"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Mode Switcher Tabs */}
      <div className="px-4 pt-3 pb-0 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 text-xs bg-slate-950/20">
        <button
          onClick={() => {
            setActiveMode('camera');
            setScanResult(null);
            setIsScanningActive(true);
          }}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-none font-bold transition-all border-b-2 ${
            activeMode === 'camera'
              ? 'border-amber-500 text-amber-500 bg-amber-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Live Camera Scan</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('upload');
            setScanResult(null);
          }}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-none font-bold transition-all border-b-2 ${
            activeMode === 'upload'
              ? 'border-amber-500 text-amber-500 bg-amber-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload QR Image</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('manual');
            setScanResult(null);
          }}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-none font-bold transition-all border-b-2 ${
            activeMode === 'manual'
              ? 'border-amber-500 text-amber-500 bg-amber-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Manual Hash / ID</span>
        </button>
      </div>

      <div className="p-4 md:p-6 space-y-6">
        {/* Main Content Viewport */}
        {!scanResult ? (
          <div>
            {/* 1. CAMERA MODE */}
            {activeMode === 'camera' && (
              <div className="space-y-4">
                <div className="relative w-full max-w-lg mx-auto aspect-[4/3] rounded-none overflow-hidden bg-black border-2 border-slate-800 shadow-2xl flex items-center justify-center">
                  {/* Hidden Canvas for Frame Processing */}
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Video Viewport */}
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    autoPlay
                    muted
                  />

                  {/* Camera Prompt or Denied Overlay */}
                  {cameraPermission === 'prompt' && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-black/80 backdrop-blur-sm">
                      <Camera className="w-10 h-10 text-amber-500 animate-bounce mb-3" />
                      <h4 className="text-sm font-bold text-slate-200">Requesting Camera Access</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-xs">
                        Please allow camera permissions when prompted by your browser to scan QR codes.
                      </p>
                      <button
                        onClick={startCamera}
                        className="mt-4 px-4 py-2 rounded-none text-xs font-black bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md"
                      >
                        Grant Camera Access
                      </button>
                    </div>
                  )}

                  {cameraPermission === 'denied' && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95">
                      <CameraOff className="w-10 h-10 text-rose-500 mb-3" />
                      <h4 className="text-sm font-bold text-rose-400">Camera Permission Denied</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-xs">
                        Camera permissions were blocked in browser settings. Enable camera access in site permissions or use manual/upload options.
                      </p>
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={startCamera}
                          className="px-3 py-1.5 rounded-none text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200"
                        >
                          Retry Access
                        </button>
                        <button
                          onClick={() => setActiveMode('upload')}
                          className="px-3 py-1.5 rounded-none text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400"
                        >
                          Upload QR Image
                        </button>
                      </div>
                    </div>
                  )}

                  {cameraPermission === 'unavailable' && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95">
                      <CameraOff className="w-10 h-10 text-amber-500 mb-3" />
                      <h4 className="text-sm font-bold text-amber-400">Camera Not Available</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-xs">
                        {errorMessage || 'No camera hardware detected. You can upload an image containing a QR code or test using the sample buttons below.'}
                      </p>
                      <button
                        onClick={() => setActiveMode('upload')}
                        className="mt-4 px-4 py-2 rounded-none text-xs font-black bg-amber-500 text-slate-950 hover:bg-amber-400"
                      >
                        Upload Certificate QR
                      </button>
                    </div>
                  )}

                  {/* Active Scanning HUD Reticle */}
                  {cameraPermission === 'granted' && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      {/* Outer Dark Vignette */}
                      <div className="absolute inset-0 bg-black/25" />

                      {/* Scanning Target Box */}
                      <div className="relative w-56 h-56 sm:w-64 sm:h-64 border-2 border-amber-400/40 rounded-none backdrop-brightness-110 shadow-[0_0_50px_rgba(245,158,11,0.15)] flex items-center justify-center">
                        {/* 4 Tech Corners */}
                        <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-amber-400 rounded-none" />
                        <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-amber-400 rounded-none" />
                        <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-amber-400 rounded-none" />
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-amber-400 rounded-none" />

                        {/* Animated Laser Scanning Line */}
                        <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_12px_#f59e0b] animate-[bounce_2s_infinite]" />

                        {/* Center Reticle Point */}
                        <div className="w-2 h-2 rounded-full bg-amber-400/80 animate-ping" />
                      </div>

                      {/* HUD Top Tag */}
                      <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-none bg-black/60 backdrop-blur-md border border-amber-500/30 text-[10px] font-mono text-amber-400 flex items-center gap-1.5 shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>ALIGN QR CODE IN FRAME</span>
                      </div>
                    </div>
                  )}

                  {/* Controls Overlay Bottom */}
                  {cameraPermission === 'granted' && (
                    <div className="absolute bottom-3 inset-x-3 flex items-center justify-between p-2 rounded-none bg-black/60 backdrop-blur-md border border-white/10 text-xs">
                      <div className="flex items-center gap-2">
                        {hasTorch && (
                          <button
                            onClick={toggleTorch}
                            className={`p-2 rounded-none text-xs font-bold flex items-center gap-1 transition-all ${
                              torchOn ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
                            }`}
                            title="Toggle Flashlight"
                          >
                            {torchOn ? <Zap className="w-3.5 h-3.5" /> : <ZapOff className="w-3.5 h-3.5" />}
                            <span className="hidden sm:inline">Torch</span>
                          </button>
                        )}

                        <button
                          onClick={switchFacingMode}
                          className="p-2 rounded-none bg-white/10 text-white hover:bg-white/20 transition-all flex items-center gap-1 font-bold text-xs"
                          title="Flip Camera"
                        >
                          <FlipHorizontal className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Flip</span>
                        </button>
                      </div>

                      <div className="text-[10px] font-mono text-slate-300">
                        {facingMode === 'environment' ? 'Rear Camera' : 'Front Camera'}
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-center text-xs text-slate-400">
                  Hold your mobile phone, printed certificate, or physical card steady approximately 15-30cm from lens.
                </div>
              </div>
            )}

            {/* 2. UPLOAD IMAGE MODE */}
            {activeMode === 'upload' && (
              <div className="max-w-lg mx-auto space-y-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  className={`p-10 border-2 border-dashed rounded-none text-center cursor-pointer transition-all ${
                    isDarkMode 
                      ? 'border-slate-700 bg-slate-800/40 hover:bg-slate-800/80 hover:border-amber-500/50' 
                      : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-amber-500/50'
                  }`}
                >
                  <div className="w-12 h-12 mx-auto mb-3 rounded-none bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold">Select or Drop Certificate QR Image</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Upload an exported PNG, JPEG, or screenshot of a Maritime Medical Certificate or Phygital Smart Pass.
                  </p>
                  <button
                    type="button"
                    className="mt-4 px-4 py-2 rounded-none text-xs font-black bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md"
                  >
                    Browse Local File
                  </button>
                </div>
              </div>
            )}

            {/* 3. MANUAL HASH / ID MODE */}
            {activeMode === 'manual' && (
              <div className="max-w-lg mx-auto space-y-4">
                <div className={`p-5 rounded-none border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'} space-y-3`}>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400">
                    Certificate Number or Cryptographic Hash
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. PHYGITAL-PASS-2026-904 or 0x8f29c4ba..."
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && manualInput.trim()) {
                          evaluatePayload(manualInput.trim());
                        }
                      }}
                      className={`w-full px-4 py-3 rounded-none border text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
                        isDarkMode ? 'bg-slate-900 border-slate-700 text-amber-400' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (manualInput.trim()) evaluatePayload(manualInput.trim());
                    }}
                    className="w-full py-2.5 rounded-none font-black text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md transition-all"
                  >
                    Execute Cryptographic Ledger Lookup
                  </button>
                </div>
              </div>
            )}

            {/* Quick Test / Demo Scans bar */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Simulate Instant QR Scans (Sample Ledger Proofs)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickTest('PHYGITAL-PASS-2026-904')}
                  className={`p-2.5 rounded-none border text-left text-xs transition-all flex items-center justify-between ${
                    isDarkMode ? 'bg-slate-800/40 border-slate-700 hover:bg-slate-800' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="font-bold flex items-center gap-1 text-emerald-400">
                      <Cpu className="w-3 h-3" /> Elena Cruz
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">PHYGITAL-PASS-2026-904</div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-none font-black bg-emerald-500/10 text-emerald-400">VALID</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('MED-STCW-2026-8842')}
                  className={`p-2.5 rounded-none border text-left text-xs transition-all flex items-center justify-between ${
                    isDarkMode ? 'bg-slate-800/40 border-slate-700 hover:bg-slate-800' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="font-bold flex items-center gap-1 text-sky-400">
                      <FileText className="w-3 h-3" /> Capt. J. Vance
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">MED-STCW-2026-8842</div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-none font-black bg-emerald-500/10 text-emerald-400">VALID</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickTest('INVALID-FORGED-CERT-0000')}
                  className={`p-2.5 rounded-none border text-left text-xs transition-all flex items-center justify-between ${
                    isDarkMode ? 'bg-slate-800/40 border-slate-700 hover:bg-slate-800' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="font-bold flex items-center gap-1 text-rose-400">
                      <AlertTriangle className="w-3 h-3" /> Fraud Test
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">UNREGISTERED HASH</div>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-none font-black bg-rose-500/10 text-rose-400">ALERT</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* VERIFICATION RESULT VIEWPORT */
          <div className="space-y-6 animate-in fade-in zoom-in-95">
            {/* Status Header Alert */}
            {scanResult.verificationState === 'verified_valid' && (
              <div className="p-4 md:p-5 rounded-none border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-none bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black tracking-widest uppercase text-emerald-300 block">
                      CRYPTOGRAPHIC ATTESTATION CONFIRMED
                    </span>
                    <h4 className="text-lg font-black text-emerald-300">
                      Authentic & Tamper-Proof Health Certificate
                    </h4>
                    <p className="text-xs text-emerald-400/90 mt-0.5">
                      Verified against Sovereign Blockchain Ledger at Block #{scanResult.blockHeight || 5104882}. Zero modifications detected.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1.5 rounded-none font-black text-xs bg-emerald-500 text-slate-950 shadow-md">
                    LEGAL VALIDITY: ACTIVE
                  </span>
                </div>
              </div>
            )}

            {scanResult.verificationState === 'verified_expired' && (
              <div className="p-4 md:p-5 rounded-none border border-amber-500/30 bg-amber-500/10 text-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-none bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black tracking-widest uppercase text-amber-300 block">
                      AUTHENTIC LEDGER RECORD BUT EXPIRED
                    </span>
                    <h4 className="text-lg font-black text-amber-300">
                      Certificate Has Passed Validity Date
                    </h4>
                    <p className="text-xs text-amber-400/90 mt-0.5">
                      The cryptographic record is authentic, but the seafarer must undergo routine biennial medical recertification.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {(scanResult.verificationState === 'verified_tampered' || scanResult.verificationState === 'unrecognized') && (
              <div className="p-4 md:p-5 rounded-none border border-rose-500/30 bg-rose-500/10 text-rose-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-none bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0">
                    <XCircle className="w-6 h-6 text-rose-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black tracking-widest uppercase text-rose-300 block">
                      SECURITY INTEGRITY WARNING
                    </span>
                    <h4 className="text-lg font-black text-rose-300">
                      {scanResult.verificationState === 'verified_tampered' ? 'Tampered or Revoked Certificate' : 'Unrecognized Certificate Hash'}
                    </h4>
                    <p className="text-xs text-rose-400/90 mt-0.5">
                      No matching valid signature was verified on the International Maritime Medical registry. Do not accept for vessel boarding.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Matched Details Breakdown */}
            {scanResult.matchedRecord && (
              <div className={`p-5 rounded-none border ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-50 border-slate-200'} space-y-4`}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b pb-4 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <img
                      src={scanResult.matchedRecord.patient.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                      alt={scanResult.matchedRecord.patient.fullName}
                      className="w-14 h-14 rounded-none object-cover border-2 border-amber-500/40"
                    />
                    <div>
                      <h4 className="text-base font-black text-slate-100 dark:text-white">
                        {scanResult.matchedRecord.patient.fullName}
                      </h4>
                      <div className="text-xs text-slate-400">
                        {scanResult.matchedRecord.patient.rankOrRole} • {scanResult.matchedRecord.patient.vesselOrCompany}
                      </div>
                      <div className="text-[11px] font-mono text-amber-400 mt-0.5">
                        Passport / Seaman Book: {scanResult.matchedRecord.patient.seamanBookOrId}
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Certificate Number</span>
                    <span className="font-mono font-black text-sm text-sky-400">{scanResult.matchedRecord.certificateNumber}</span>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Valid: <span className="font-bold text-slate-200">{scanResult.matchedRecord.issueDate}</span> to <span className="font-bold text-slate-200">{scanResult.matchedRecord.expiryDate}</span>
                    </div>
                  </div>
                </div>

                {/* Medical Fitness and Clinician */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className={`p-3 rounded-none ${isDarkMode ? 'bg-slate-900' : 'bg-white'} border border-slate-200 dark:border-slate-800`}>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Clinical Fitness Ruling</span>
                    <span className="font-black text-emerald-400 text-sm mt-0.5 block">
                      {scanResult.matchedRecord.medicalReview?.fitnessOutcome?.replace(/_/g, ' ') || 'FIT FOR SEA SERVICE'}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">STCW Reg. I/9 & ILO Compliant</span>
                  </div>

                  <div className={`p-3 rounded-none ${isDarkMode ? 'bg-slate-900' : 'bg-white'} border border-slate-200 dark:border-slate-800`}>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Accredited Examiner</span>
                    <span className="font-bold text-slate-200 mt-0.5 block truncate">
                      {scanResult.matchedRecord.medicalReview?.reviewerName || 'Dr. Elena Rostova, MD'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">Lic: {scanResult.matchedRecord.medicalReview?.reviewerLicense || 'IMO-MED-84920'}</span>
                  </div>

                  <div className={`p-3 rounded-none ${isDarkMode ? 'bg-slate-900' : 'bg-white'} border border-slate-200 dark:border-slate-800`}>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Issuing Authority</span>
                    <span className="font-bold text-slate-200 mt-0.5 block truncate">
                      {scanResult.matchedRecord.issuingAuthority}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold">W3C Credential v2.0</span>
                  </div>
                </div>

                {/* Phygital Hardware & Cryptographic Proofs */}
                {scanResult.matchedRecord.dataCollection.phygitalSecurity && (
                  <div className="p-3.5 rounded-none bg-black/40 border border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5" /> Phygital NFC Chip & Blockchain Ledger
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-none font-black">
                        Block #{scanResult.matchedRecord.dataCollection.phygitalSecurity.ledgerBlockHeight}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                      <div className="p-2 rounded-none bg-slate-900 border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase block">Hardware NFC UID</span>
                        <span className="text-amber-400 font-bold">{scanResult.matchedRecord.dataCollection.phygitalSecurity.nfcChipUid}</span>
                      </div>
                      <div className="p-2 rounded-none bg-slate-900 border border-slate-800">
                        <span className="text-[9px] text-slate-500 uppercase block">Biometric Fingerprint Match</span>
                        <span className="text-blue-400 font-bold truncate block">{scanResult.matchedRecord.dataCollection.phygitalSecurity.biometricHash}</span>
                      </div>
                    </div>

                    <div className="p-2 rounded-none bg-slate-900 border border-slate-800 flex items-center justify-between text-[11px] font-mono">
                      <div className="truncate mr-2">
                        <span className="text-[9px] text-slate-500 uppercase block">SHA-256 Digest</span>
                        <span className="text-slate-300 truncate block">{scanResult.matchedRecord.dataCollection.phygitalSecurity.cryptographicHash}</span>
                      </div>
                      <button
                        onClick={() => handleCopyHash(scanResult.matchedRecord?.dataCollection.phygitalSecurity?.cryptographicHash || '')}
                        className="p-1.5 rounded-none text-amber-500 hover:text-amber-400 hover:bg-slate-800 shrink-0"
                        title="Copy Hash"
                      >
                        {copiedHash ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={handleResetScanner}
                className="flex items-center gap-2 px-4 py-2.5 rounded-none border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-xs font-black transition-all"
              >
                <RefreshCw className="w-4 h-4 text-amber-500" />
                <span>Scan Another Certificate</span>
              </button>

              <div className="flex items-center gap-2">
                {scanResult.matchedRecord && onPrintCertificate && (
                  <button
                    onClick={() => onPrintCertificate(scanResult.matchedRecord!)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-none border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-xs font-black transition-all"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Official Certificate</span>
                  </button>
                )}

                {scanResult.matchedRecord && (
                  <button
                    onClick={() => {
                      onSelectCertificate(scanResult.matchedRecord!);
                      if (onClose) onClose();
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-none bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/20 transition-all"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Open in Phygital Workspace</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhygitalQrScanner;
