import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface UniversalPaymentGatewayProps {
  amountUsd: number;
  planName: string;
  onSuccess: () => void;
  onCancel: () => void;
  initialGateway?: PaymentMethodType;
}

type PaymentMethodType = 'stripe_card' | 'paypal' | 'rupay' | 'razorpay' | 'paytm' | 'upi_qr' | 'direct_card';

export const UniversalPaymentGateway: React.FC<UniversalPaymentGatewayProps> = ({
  amountUsd,
  planName,
  onSuccess,
  onCancel,
  initialGateway = 'upi_qr',
}) => {
  const [selectedGateway, setSelectedGateway] = useState<PaymentMethodType>(initialGateway);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'verifying' | 'processing' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [progressStep, setProgressStep] = useState(0);
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes for QR scan, 5 for other
  const [upiProvider, setUpiProvider] = useState<'gpay' | 'phonepe' | 'paytm' | 'bhim'>('gpay');

  // Card States (shared)
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [saveCard, setSaveCard] = useState(false);
  const [cardBrand, setCardBrand] = useState<'visa' | 'mastercard' | 'rupay' | 'amex' | 'generic'>('generic');

  // PayPal States
  const [paypalEmail, setPaypalEmail] = useState('');
  const [paypalPassword, setPaypalPassword] = useState('');
  const [paypalStep, setPaypalStep] = useState<'login' | 'authorize'>('login');

  // PayTM States
  const [paytmMobile, setPaytmMobile] = useState('');
  const [paytmOtp, setPaytmOtp] = useState('');
  const [paytmStep, setPaytmStep] = useState<'phone' | 'otp' | 'confirm'>('phone');

  // Razorpay States
  const [razorpayMethod, setRazorpayMethod] = useState<'card' | 'netbanking' | 'upi_vpa'>('card');
  const [razorpayVpa, setRazorpayVpa] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Dynamic QR Code States
  const [qrGenerated, setQrGenerated] = useState(false);
  const [telemetryLog, setTelemetryLog] = useState<string[]>([
    'Initializing secure cryptographic payment socket...',
    'Establishing handshake with NPCI sovereign UPI terminal...',
  ]);

  const amountInInr = Math.round(amountUsd * 83.4);

  const formatUsd = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatInr = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Timer countdown
  useEffect(() => {
    if (paymentStatus === 'success' || paymentStatus === 'failed') return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPaymentStatus('failed');
          setStatusMessage('Payment verification session expired. Please regenerate the QR code or try another gateway.');
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [paymentStatus]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Detect card brand
  useEffect(() => {
    const cleanNumber = cardNumber.replace(/\s+/g, '');
    if (cleanNumber.startsWith('4')) {
      setCardBrand('visa');
    } else if (cleanNumber.startsWith('5')) {
      setCardBrand('mastercard');
    } else if (cleanNumber.startsWith('6')) {
      setCardBrand('rupay');
    } else if (cleanNumber.startsWith('3')) {
      setCardBrand('amex');
    } else {
      setCardBrand('generic');
    }
  }, [cardNumber]);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 16) input = input.slice(0, 16);
    const formatted = input.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 4) input = input.slice(0, 4);
    if (input.length >= 2) {
      input = input.slice(0, 2) + '/' + input.slice(2);
    }
    setExpiry(input);
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    const limit = cardBrand === 'amex' ? 4 : 3;
    if (input.length > limit) input = input.slice(0, limit);
    setCvv(input);
  };

  // Simulated live telemetry logs for UPI scanning
  useEffect(() => {
    if (selectedGateway === 'upi_qr' && !qrGenerated) {
      const timer = setTimeout(() => {
        setQrGenerated(true);
        setTelemetryLog(prev => [
          ...prev,
          `Dynamic QR signature compiled for ₹${amountInInr.toLocaleString()} INR`,
          'Listening on NPCI port 5022 for real-time customer mobile scanning...',
        ]);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [selectedGateway, qrGenerated]);

  // Periodic polling updates to simulate mobile active scanning
  useEffect(() => {
    if (selectedGateway === 'upi_qr' && qrGenerated && paymentStatus === 'idle') {
      const logs = [
        'Heartbeat: NPCI gateway active.',
        'User status: Device location coordinated with regional hub...',
        'Notification: Device detected scanning QR layout...',
        'Awaiting mobile biometric confirmation on seafarer cell...',
      ];
      let counter = 0;
      const interval = setInterval(() => {
        if (counter < logs.length) {
          setTelemetryLog(prev => [...prev, logs[counter]]);
          counter++;
        } else {
          clearInterval(interval);
        }
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [selectedGateway, qrGenerated, paymentStatus]);

  // Handle Scan & Mobile Simulation Success
  const handleSimulatedMobilePay = () => {
    setPaymentStatus('verifying');
    setStatusMessage('UPI QR scan confirmed on mobile. Querying RBI payment gateway...');
    setProgressStep(1);

    setTimeout(() => {
      setPaymentStatus('processing');
      setStatusMessage('Checking customer bank balance. Resolving NPCI sovereign ledger nodes...');
      setProgressStep(2);

      setTimeout(() => {
        setStatusMessage('Biometric validation approved. Tokenizing instant UPI certificate...');
        setProgressStep(3);

        setTimeout(() => {
          setStatusMessage('Finalizing encrypted subscription ledger update on sovereign database...');
          setProgressStep(4);

          setTimeout(() => {
            setPaymentStatus('success');
            setTimeout(() => {
              onSuccess();
            }, 3000);
          }, 1200);
        }, 1200);
      }, 1500);
    }, 1500);
  };

  // Stripe & Cards pay
  const handleCardPay = (e: React.FormEvent, type: 'stripe' | 'direct' | 'rupay') => {
    e.preventDefault();
    if (cardNumber.replace(/\s+/g, '').length < 16) {
      alert('Please enter a valid 16-digit card number.');
      return;
    }
    if (expiry.length < 5) {
      alert('Please enter a valid expiry date (MM/YY).');
      return;
    }
    if (cvv.length < 3) {
      alert('Please enter a valid security code.');
      return;
    }

    setPaymentStatus('verifying');
    setStatusMessage(
      type === 'stripe'
        ? 'Connecting to Stripe API Servers...'
        : type === 'rupay'
        ? 'Routing via National Payments Corporation of India (NPCI) RuPay core...'
        : 'Sending card payload to credit network...'
    );
    setProgressStep(1);

    setTimeout(() => {
      setPaymentStatus('processing');
      setStatusMessage(
        type === 'stripe'
          ? 'Stripe 3D-Secure V2: Initiating biometric/OTP verification...'
          : type === 'rupay'
          ? 'NPCI Sovereign Settlement: Verifying UPI dual-layer OTP pin...'
          : 'Direct Ledger: Bypassing local proxies to route via secure merchant accounts...'
      );
      setProgressStep(2);

      setTimeout(() => {
        setStatusMessage('Visa/MC/RuPay Secure Network: Settlement approved. Tokenizing payload...');
        setProgressStep(3);

        setTimeout(() => {
          setStatusMessage('Finalizing encrypted subscription ledger update...');
          setProgressStep(4);

          setTimeout(() => {
            setPaymentStatus('success');
            setTimeout(() => {
              onSuccess();
            }, 3000);
          }, 1200);
        }, 1200);
      }, 1500);
    }, 1500);
  };

  // PayPal pay
  const handlePaypalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paypalStep === 'login') {
      if (!paypalEmail.includes('@')) {
        alert('Please enter a valid PayPal email address.');
        return;
      }
      setPaymentStatus('verifying');
      setStatusMessage('Authenticating secure PayPal login credentials...');
      setProgressStep(1);

      setTimeout(() => {
        setPaymentStatus('idle');
        setPaypalStep('authorize');
        setProgressStep(2);
      }, 1500);
    } else {
      setPaymentStatus('processing');
      setStatusMessage('PayPal Express Checkout: Directing authorized balance draft...');
      setProgressStep(3);

      setTimeout(() => {
        setStatusMessage('Encrypted settlement matching from PayPal Wallet...');
        setProgressStep(4);
        setTimeout(() => {
          setPaymentStatus('success');
          setTimeout(() => {
            onSuccess();
          }, 3000);
        }, 1200);
      }, 1500);
    }
  };

  // PayTM Pay
  const handlePaytmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paytmStep === 'phone') {
      if (paytmMobile.length < 10) {
        alert('Please enter a valid 10-digit mobile number linked with PayTM.');
        return;
      }
      setPaymentStatus('verifying');
      setStatusMessage('Querying PayTM User Directory for linked wallet or post-paid account...');
      setProgressStep(1);

      setTimeout(() => {
        setPaymentStatus('idle');
        setPaytmStep('otp');
        setProgressStep(2);
      }, 1500);
    } else if (paytmStep === 'otp') {
      if (paytmOtp.length < 6) {
        alert('Please enter the 6-digit OTP sent to your device.');
        return;
      }
      setPaymentStatus('verifying');
      setStatusMessage('Reconciling One-Time Password with PayTM Authenticator nodes...');
      setProgressStep(2);

      setTimeout(() => {
        setPaymentStatus('idle');
        setPaytmStep('confirm');
        setProgressStep(3);
      }, 1500);
    } else {
      setPaymentStatus('processing');
      setStatusMessage('Directing PayTM Wallet settlement payload. Deducting balance...');
      setProgressStep(4);

      setTimeout(() => {
        setPaymentStatus('success');
        setTimeout(() => {
          onSuccess();
        }, 3000);
      }, 1500);
    }
  };

  // Razorpay Pay
  const handleRazorpaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (razorpayMethod === 'upi_vpa' && !razorpayVpa.includes('@')) {
      alert('Please enter a valid Virtual Payment Address (VPA) / UPI ID.');
      return;
    }

    setPaymentStatus('verifying');
    setStatusMessage('Initiating Razorpay Order ID link: rzp_live_' + Math.floor(Math.random() * 90000000));
    setProgressStep(1);

    setTimeout(() => {
      setPaymentStatus('processing');
      setStatusMessage(
        razorpayMethod === 'card'
          ? 'Routing card details via Razorpay Direct Gateway...'
          : razorpayMethod === 'netbanking'
          ? `Redirecting to secure ${selectedBank} login gateway...`
          : `Sending collect request to VPA address: ${razorpayVpa}...`
      );
      setProgressStep(2);

      setTimeout(() => {
        setStatusMessage('Razorpay API: Transaction confirmed by payment processing partner.');
        setProgressStep(3);

        setTimeout(() => {
          setPaymentStatus('success');
          setTimeout(() => {
            onSuccess();
          }, 3000);
        }, 1200);
      }, 1500);
    }, 1500);
  };

  return (
    <div className="bg-slate-900 border border-blue-900/40 rounded-none overflow-hidden shadow-2xl relative max-w-xl w-full mx-auto text-white">
      {/* Brand Header */}
      <div className="bg-gradient-to-r from-blue-950 via-[#0a1b3a] to-slate-950 p-6 border-b border-blue-900/30 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-none flex items-center justify-center text-white font-black shadow-lg shadow-amber-500/10">
            <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider text-white">SECURE CHECKOUT</h3>
            <p className="text-[9px] text-amber-500 font-bold uppercase tracking-widest">Sovereign Cryptographic Pipeline</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-blue-300 font-black uppercase tracking-wider">{planName} TIER</p>
          <p className="text-lg font-black text-amber-400">
            {formatUsd(amountUsd)} <span className="text-[10px] text-slate-400">({formatInr(amountInInr)})</span>
          </p>
        </div>
      </div>

      {/* Tabs */}
      {paymentStatus === 'idle' && (
        <div className="px-6 pt-6">
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-950/60 rounded-none border border-blue-900/20 text-center mb-1">
            <button
              onClick={() => { setSelectedGateway('upi_qr'); setTimeLeft(180); }}
              className={`py-2 px-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${selectedGateway === 'upi_qr' ? 'bg-amber-500 text-slate-950 shadow-lg font-bold' : 'text-blue-300/60 hover:text-white'}`}
            >
              UPI QR
            </button>
            <button
              onClick={() => { setSelectedGateway('stripe_card'); setTimeLeft(300); }}
              className={`py-2 px-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${selectedGateway === 'stripe_card' ? 'bg-amber-500 text-slate-950 shadow-lg font-bold' : 'text-blue-300/60 hover:text-white'}`}
            >
              Stripe
            </button>
            <button
              onClick={() => { setSelectedGateway('paypal'); setTimeLeft(300); }}
              className={`py-2 px-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${selectedGateway === 'paypal' ? 'bg-amber-500 text-slate-950 shadow-lg font-bold' : 'text-blue-300/60 hover:text-white'}`}
            >
              PayPal
            </button>
            <button
              onClick={() => { setSelectedGateway('rupay'); setTimeLeft(300); }}
              className={`py-2 px-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${selectedGateway === 'rupay' ? 'bg-amber-500 text-slate-950 shadow-lg font-bold' : 'text-blue-300/60 hover:text-white'}`}
            >
              RuPay Card
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950/60 rounded-none border border-blue-900/20 text-center mt-1">
            <button
              onClick={() => { setSelectedGateway('razorpay'); setTimeLeft(300); }}
              className={`py-2 px-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${selectedGateway === 'razorpay' ? 'bg-amber-500 text-slate-950 shadow-lg font-bold' : 'text-blue-300/60 hover:text-white'}`}
            >
              Razorpay
            </button>
            <button
              onClick={() => { setSelectedGateway('paytm'); setTimeLeft(300); }}
              className={`py-2 px-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${selectedGateway === 'paytm' ? 'bg-amber-500 text-slate-950 shadow-lg font-bold' : 'text-blue-300/60 hover:text-white'}`}
            >
              PayTM Wallet
            </button>
            <button
              onClick={() => { setSelectedGateway('direct_card'); setTimeLeft(300); }}
              className={`py-2 px-1 rounded-none text-[9px] font-black uppercase tracking-wider transition-all ${selectedGateway === 'direct_card' ? 'bg-amber-500 text-slate-950 shadow-lg font-bold' : 'text-blue-300/60 hover:text-white'}`}
            >
              Debit/Credit Card
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          {paymentStatus === 'idle' ? (
            <motion.div
              key={selectedGateway}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* TIMER ROW */}
              <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-950/40 px-4 py-2 rounded-none">
                <span>TX SESSION: <span className="text-amber-500">NEX-GW-{(230000 + Math.floor(Math.random() * 500000))}</span></span>
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping"></span>
                  Expires: {formatTime(timeLeft)}
                </span>
              </div>

              {/* UPI DYNAMIC QR CODE GENERATOR */}
              {selectedGateway === 'upi_qr' && (
                <div className="space-y-6">
                  {/* Internal UPI app subselector */}
                  <div className="grid grid-cols-4 gap-2 p-1 bg-slate-950/40 rounded-none border border-blue-900/10">
                    {['gpay', 'phonepe', 'paytm', 'bhim'].map((app) => (
                      <button
                        type="button"
                        key={app}
                        onClick={() => setUpiProvider(app as any)}
                        className={`py-1.5 px-2 rounded-none text-[8px] font-black uppercase tracking-wider transition-all ${upiProvider === app ? 'bg-blue-950 text-amber-400' : 'text-slate-400 hover:text-white'}`}
                      >
                        {app === 'gpay' ? 'GPay' : app === 'phonepe' ? 'PhonePe' : app === 'paytm' ? 'Paytm' : 'BHIM'}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col items-center justify-center space-y-4 py-2">
                    {/* Dynamic QR Code Canvas with Scanning Line */}
                    <div className="relative p-4 bg-white rounded-none shadow-2xl border-4 border-amber-500/20 max-w-[180px] w-full">
                      {/* Laser scanning laser */}
                      <div className="absolute left-0 right-0 h-0.5 bg-amber-500 shadow-[0_0_10px_#f59e0b] animate-bounce top-4 z-10 opacity-75"></div>
                      
                      {qrGenerated ? (
                        <svg className="w-full h-auto text-slate-900" viewBox="0 0 100 100">
                          <rect width="100" height="100" fill="white" />
                          {/* Anchor squares */}
                          <rect x="5" y="5" width="22" height="22" fill="black" />
                          <rect x="8" y="8" width="16" height="16" fill="white" />
                          <rect x="11" y="11" width="10" height="10" fill="black" />

                          <rect x="73" y="5" width="22" height="22" fill="black" />
                          <rect x="76" y="8" width="16" height="16" fill="white" />
                          <rect x="79" y="11" width="10" height="10" fill="black" />

                          <rect x="5" y="73" width="22" height="22" fill="black" />
                          <rect x="8" y="76" width="16" height="16" fill="white" />
                          <rect x="11" y="79" width="10" height="10" fill="black" />

                          {/* Center Brand Placeholder */}
                          <rect x="42" y="42" width="16" height="16" fill="black" rx="4" />
                          <circle cx="50" cy="50" r="5" fill="#f59e0b" />

                          {/* Complex generated matrix blocks */}
                          <rect x="32" y="5" width="8" height="8" fill="black" />
                          <rect x="45" y="5" width="12" height="4" fill="black" />
                          <rect x="62" y="10" width="6" height="12" fill="black" />
                          <rect x="32" y="20" width="15" height="4" fill="black" />
                          <rect x="52" y="20" width="5" height="15" fill="black" />
                          <rect x="5" y="32" width="8" height="12" fill="black" />
                          <rect x="18" y="38" width="10" height="6" fill="black" />
                          <rect x="32" y="32" width="6" height="16" fill="black" />
                          <rect x="65" y="32" width="12" height="6" fill="black" />
                          <rect x="73" y="42" width="12" height="12" fill="black" />
                          <rect x="5" y="52" width="16" height="6" fill="black" />
                          <rect x="25" y="52" width="10" height="12" fill="black" />
                          <rect x="65" y="60" width="22" height="6" fill="black" />
                          <rect x="32" y="68" width="8" height="12" fill="black" />
                          <rect x="45" y="65" width="14" height="6" fill="black" />
                          <rect x="45" y="76" width="6" height="14" fill="black" />
                          <rect x="58" y="76" width="12" height="12" fill="black" />
                          <rect x="76" y="76" width="12" height="4" fill="black" />
                          <rect x="76" y="85" width="4" height="10" fill="black" />
                        </svg>
                      ) : (
                        <div className="h-36 w-36 flex flex-col items-center justify-center bg-slate-950/20 rounded-none space-y-2">
                          <div className="w-6 h-6 border-2 border-[#f59e0b] border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Compiling QR...</span>
                        </div>
                      )}
                    </div>

                    <div className="text-center max-w-sm">
                      <p className="text-xs font-bold text-blue-200">
                        Scan with your smartphone using {upiProvider === 'gpay' ? 'Google Pay' : upiProvider === 'phonepe' ? 'PhonePe' : upiProvider === 'paytm' ? 'PayTM App' : 'BHIM app'}
                      </p>
                      <p className="text-[9px] text-amber-500 mt-1 uppercase tracking-wider font-mono font-bold">
                        Payable: ₹{amountInInr.toLocaleString()} INR (Ref: NEX-UPI-{(3410 + Math.floor(Math.random() * 9000))})
                      </p>
                    </div>

                    {/* NPCI / UPI Gateway Telemetry Log Panel */}
                    <div className="w-full max-w-sm bg-slate-950/80 border border-blue-900/30 rounded-none p-3 font-mono text-[8px] text-slate-400 space-y-1 text-left select-none max-h-24 overflow-y-auto">
                      <p className="text-[7px] text-[#f59e0b] uppercase font-black tracking-widest border-b border-blue-900/20 pb-1 mb-1">NPCI Socket Status Stream</p>
                      {telemetryLog.map((log, index) => (
                        <div key={index} className="flex gap-1.5 items-start">
                          <span className="text-emerald-500 font-bold shrink-0">✔</span>
                          <span>{log}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={handleSimulatedMobilePay}
                      className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-[0.2em] rounded-none transition-all shadow-xl text-xs flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      Simulate Scan & Confirm Payment
                    </button>
                  </div>
                </div>
              )}

              {/* STRIPE CARD VIEW */}
              {selectedGateway === 'stripe_card' && (
                <form onSubmit={(e) => handleCardPay(e, 'stripe')} className="space-y-4">
                  {/* Visual Card Component */}
                  <div className="relative h-44 w-full bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 rounded-none border border-white/10 p-5 shadow-2xl overflow-hidden flex flex-col justify-between group">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.2),transparent)]"></div>
                    <div className="absolute -right-10 -top-10 w-32 h-32 bg-amber-500/15 rounded-full blur-2xl group-hover:bg-amber-500/25 transition-all duration-700"></div>

                    <div className="flex justify-between items-center z-10">
                      <div className="flex items-center gap-1">
                        <div className="w-8 h-6 bg-amber-500/10 rounded-none border border-amber-500/30 flex items-center justify-center">
                          <svg className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <rect x="3" y="11" width="18" height="11" rx="2" strokeWidth={2} />
                            <path d="M7 11V7a5 5 0 0110 0v4" strokeWidth={2} />
                          </svg>
                        </div>
                        <span className="text-[8px] font-bold tracking-widest uppercase text-slate-400">Stripe Sandbox Secure</span>
                      </div>
                      <div className="h-6 flex items-center">
                        {cardBrand === 'visa' && <span className="text-lg font-black italic text-blue-400">VISA</span>}
                        {cardBrand === 'mastercard' && <span className="text-lg font-black italic text-rose-400">MasterCard</span>}
                        {cardBrand === 'rupay' && <span className="text-lg font-black italic text-orange-400">RuPay</span>}
                        {cardBrand === 'amex' && <span className="text-lg font-black italic text-emerald-400">AMEX</span>}
                        {cardBrand === 'generic' && <span className="text-[10px] font-black tracking-widest text-slate-500">SECURE CARD</span>}
                      </div>
                    </div>

                    <div className="z-10">
                      <div className="w-9 h-7 bg-amber-400/20 rounded-none mb-2 border border-amber-400/30 flex items-center justify-center">
                        <div className="grid grid-cols-3 gap-0.5 w-6 h-5 opacity-80">
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                        </div>
                      </div>
                      <p className="font-mono text-base tracking-[0.15em] text-blue-100 font-bold drop-shadow">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </p>
                    </div>

                    <div className="flex justify-between items-end z-10">
                      <div>
                        <p className="text-[7px] text-slate-500 uppercase tracking-widest">Card Holder</p>
                        <p className="font-mono text-xs uppercase tracking-wider font-bold text-slate-300">
                          {cardName || 'YOUR FULL NAME'}
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <div>
                          <p className="text-[7px] text-slate-500 uppercase tracking-widest">Expires</p>
                          <p className="font-mono text-xs font-bold text-slate-300">{expiry || 'MM/YY'}</p>
                        </div>
                        <div>
                          <p className="text-[7px] text-slate-500 uppercase tracking-widest">CVV</p>
                          <p className="font-mono text-xs font-bold text-slate-300">{cvv || '•••'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4111 2222 3333 4444"
                        className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all font-mono"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Expiration Date</label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={handleExpiryChange}
                          placeholder="MM/YY"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all font-mono"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">CVV Code</label>
                        <input
                          type="password"
                          value={cvv}
                          onChange={handleCvvChange}
                          placeholder="•••"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all font-mono"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase tracking-[0.2em] rounded-none transition-all shadow-xl text-xs mt-4 flex items-center justify-center gap-2"
                  >
                    Authorize Stripe Payment: {formatUsd(amountUsd)}
                  </button>
                </form>
              )}

              {/* PAYPAL VIEW */}
              {selectedGateway === 'paypal' && (
                <form onSubmit={handlePaypalSubmit} className="space-y-4">
                  <div className="bg-[#003087]/10 border border-[#003087]/30 p-4 rounded-none flex items-center gap-3">
                    <svg className="w-8 h-8 text-[#0079C1]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.067 6.378c.496 2.487.132 4.41-1.135 5.892-1.215 1.423-2.937 2.124-5.12 2.115l-.43-.002-.562.001-.84 5.31-.05.31-.01.07h-3.435l.01-.06.84-5.32c.045-.285.29-.49.578-.49H11.5c3.27 0 5.462-1.536 6.136-4.636.216-.99.19-1.834-.075-2.534-.23-.61-.61-.95-1.15-1.16-.27-.11-.64-.2-1.03-.24l.03-.18h3.84c.32 0 .58.21.64.52l.22 1.11z" />
                    </svg>
                    <div>
                      <p className="text-xs font-black text-blue-100 uppercase tracking-wider">PayPal Express checkout</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Direct settlement match from wallet balance</p>
                    </div>
                  </div>

                  {paypalStep === 'login' ? (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">PayPal Email Address</label>
                        <input
                          type="email"
                          value={paypalEmail}
                          onChange={(e) => setPaypalEmail(e.target.value)}
                          placeholder="your-paypal@domain.com"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Password</label>
                        <input
                          type="password"
                          value={paypalPassword}
                          onChange={(e) => setPaypalPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-4 bg-[#FFC439] hover:bg-[#ffb300] text-slate-950 font-black uppercase tracking-wider rounded-none text-xs transition-all shadow-lg mt-4"
                      >
                        Next: Secure Sign In
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-slate-950/80 border border-blue-900/20 rounded-none">
                        <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Authorized PayPal Email</p>
                        <p className="text-xs font-bold text-blue-100 mb-4">{paypalEmail}</p>

                        <div className="flex justify-between items-center text-xs pt-3 border-t border-blue-900/20">
                          <span className="text-slate-400">Available Wallet Balance:</span>
                          <span className="font-bold text-white">$4,850.00 USD</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-[#0070BA] hover:bg-[#005ea6] text-white font-black uppercase tracking-wider rounded-none text-xs transition-all shadow-lg"
                      >
                        Authorize & Complete Payment
                      </button>
                    </div>
                  )}
                </form>
              )}

              {/* RUPAY SOVEREIGN CARD VIEW */}
              {selectedGateway === 'rupay' && (
                <form onSubmit={(e) => handleCardPay(e, 'rupay')} className="space-y-4">
                  {/* Indian themed Card */}
                  <div className="relative h-44 w-full bg-gradient-to-br from-[#0F1E12] via-[#1C3B24] to-slate-950 rounded-none border border-emerald-900/30 p-5 shadow-2xl overflow-hidden flex flex-col justify-between">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                        <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400">RuPay Sovereign Core Active</span>
                      </div>
                      <span className="text-xl font-black italic text-orange-500">RuPay</span>
                    </div>

                    <div>
                      <p className="font-mono text-base tracking-[0.15em] text-emerald-50 font-bold">
                        {cardNumber || '6070 •••• •••• ••••'}
                      </p>
                    </div>

                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[7px] text-slate-500 uppercase tracking-widest">Card Holder</p>
                        <p className="font-mono text-xs uppercase tracking-wider font-bold text-slate-300">
                          {cardName || 'e.g. AMIT KUMAR'}
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <div>
                          <p className="text-[7px] text-slate-500 uppercase tracking-widest">Expiry</p>
                          <p className="font-mono text-xs font-bold text-slate-300">{expiry || 'MM/YY'}</p>
                        </div>
                        <div>
                          <p className="text-[7px] text-slate-500 uppercase tracking-widest">CVV</p>
                          <p className="font-mono text-xs font-bold text-slate-300">{cvv || '•••'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 text-left">
                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">RuPay Cardholder Name</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="e.g. Amit Kumar"
                        className="w-full bg-slate-950/80 border border-emerald-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/40 focus:border-emerald-500/50 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">RuPay Card Number (Starts with 60)</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="6070 1234 5678 9012"
                        className="w-full bg-slate-950/80 border border-emerald-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/40 focus:border-emerald-500/50 outline-none font-mono"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Expiry Date</label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={handleExpiryChange}
                          placeholder="12/29"
                          className="w-full bg-slate-950/80 border border-emerald-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/40 focus:border-emerald-500/50 outline-none font-mono"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Secure CVV PIN</label>
                        <input
                          type="password"
                          value={cvv}
                          onChange={handleCvvChange}
                          placeholder="•••"
                          className="w-full bg-slate-950/80 border border-emerald-900/30 rounded-none px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/40 focus:border-emerald-500/50 outline-none font-mono"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-[0.2em] rounded-none transition-all shadow-xl text-xs mt-4"
                  >
                    Authorize NPCI RuPay Payment: {formatInr(amountInInr)}
                  </button>
                </form>
              )}

              {/* RAZORPAY SMART CHECKOUT */}
              {selectedGateway === 'razorpay' && (
                <form onSubmit={handleRazorpaySubmit} className="space-y-4">
                  <div className="bg-blue-600/10 border border-blue-500/30 p-4 rounded-none flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="font-black text-xs text-blue-400 italic">Razorpay</div>
                      <div>
                        <p className="text-xs font-black text-blue-100 uppercase tracking-wider">Razorpay Unified API</p>
                        <p className="text-[9px] text-slate-400">Direct integration for Indian local cards, netbanking, and VPA.</p>
                      </div>
                    </div>
                    <span className="text-[7px] bg-blue-500/20 text-blue-300 font-bold px-1.5 py-0.5 rounded-none uppercase">Secured</span>
                  </div>

                  <div className="space-y-4 p-4 bg-slate-950/40 border border-blue-900/20 rounded-none">
                    <div className="flex justify-between p-1 bg-slate-950/60 rounded-none border border-blue-900/10 text-center">
                      {(['card', 'netbanking', 'upi_vpa'] as any[]).map((method) => (
                        <button
                          type="button"
                          key={method}
                          onClick={() => setRazorpayMethod(method)}
                          className={`flex-1 py-1.5 rounded-none text-[8px] font-black uppercase tracking-wider transition-all ${razorpayMethod === method ? 'bg-blue-950 text-amber-400' : 'text-slate-400 hover:text-white'}`}
                        >
                          {method === 'card' ? 'Razor Card' : method === 'netbanking' ? 'NetBanking' : 'UPI ID'}
                        </button>
                      ))}
                    </div>

                    {razorpayMethod === 'card' && (
                      <div className="space-y-3 text-left">
                        <div>
                          <label className="block text-[8px] font-black uppercase text-slate-500 mb-1">Credit / Debit Cardholder</label>
                          <input
                            type="text"
                            placeholder="John Doe"
                            className="w-full bg-slate-950 border border-blue-900/30 rounded-none px-3 py-2 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] font-black uppercase text-slate-500 mb-1">Card Number</label>
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                            placeholder="•••• •••• •••• ••••"
                            className="w-full bg-slate-950 border border-blue-900/30 rounded-none px-3 py-2 text-xs text-white font-mono"
                          />
                        </div>
                      </div>
                    )}

                    {razorpayMethod === 'netbanking' && (
                      <div className="text-left">
                        <label className="block text-[8px] font-black uppercase text-slate-500 mb-1.5">Select Indian Banking Institution</label>
                        <select
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full bg-slate-950 border border-blue-900/30 rounded-none px-3 py-2.5 text-xs text-white"
                        >
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>SBI (State Bank of India)</option>
                          <option>Axis Bank</option>
                          <option>Kotak Mahindra Bank</option>
                        </select>
                      </div>
                    )}

                    {razorpayMethod === 'upi_vpa' && (
                      <div className="text-left">
                        <label className="block text-[8px] font-black uppercase text-slate-500 mb-1">Virtual Payment Address (VPA)</label>
                        <input
                          type="text"
                          value={razorpayVpa}
                          onChange={(e) => setRazorpayVpa(e.target.value)}
                          placeholder="seafarer@okaxis"
                          className="w-full bg-slate-950 border border-blue-900/30 rounded-none px-3 py-2.5 text-xs text-white font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-[#234EAE] hover:bg-[#1D3E8C] text-white font-black uppercase tracking-[0.2em] rounded-none transition-all shadow-xl text-xs"
                  >
                    Authorize via Razorpay: {formatInr(amountInInr)}
                  </button>
                </form>
              )}

              {/* PAYTM SMART WALLET */}
              {selectedGateway === 'paytm' && (
                <form onSubmit={handlePaytmSubmit} className="space-y-4">
                  <div className="bg-[#002970]/10 border border-[#002970]/30 p-4 rounded-none flex items-center gap-3">
                    <span className="font-black text-sm text-[#00b9f5]">Paytm</span>
                    <div>
                      <p className="text-xs font-black text-blue-100 uppercase tracking-wider">Paytm Instant Node</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Secure token auth via registered seafarer mobile</p>
                    </div>
                  </div>

                  {paytmStep === 'phone' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Registered Mobile Number</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-xs text-slate-400 font-bold">+91</span>
                          <input
                            type="text"
                            value={paytmMobile}
                            onChange={(e) => setPaytmMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            placeholder="98765 43210"
                            className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none pl-12 pr-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none font-mono font-bold"
                            required
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-4 bg-[#00b9f5] hover:bg-[#0090c2] text-white font-black uppercase tracking-wider rounded-none text-xs transition-all shadow-lg mt-4"
                      >
                        Send Paytm OTP Secure Pin
                      </button>
                    </div>
                  )}

                  {paytmStep === 'otp' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Enter 6-Digit OTP Pin</label>
                        <input
                          type="text"
                          value={paytmOtp}
                          onChange={(e) => setPaytmOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="123456"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white text-center font-mono font-bold tracking-[0.5em]"
                          required
                        />
                        <p className="text-[8px] text-slate-500 uppercase font-bold text-center mt-2">Mock OTP pin: 123456</p>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-4 bg-[#00b9f5] hover:bg-[#0090c2] text-white font-black uppercase tracking-wider rounded-none text-xs transition-all shadow-lg"
                      >
                        Verify Paytm Credential
                      </button>
                    </div>
                  )}

                  {paytmStep === 'confirm' && (
                    <div className="space-y-4">
                      <div className="p-4 bg-slate-950/80 border border-blue-900/20 rounded-none text-left space-y-2">
                        <p className="text-[8px] font-black uppercase text-slate-500">PayTM Wallet Balance Profile</p>
                        <div className="flex justify-between items-baseline">
                          <span className="text-xs font-bold text-slate-300">Available Cash:</span>
                          <span className="text-lg font-black text-emerald-400">₹2,50,000 INR</span>
                        </div>
                        <div className="flex justify-between items-baseline border-t border-blue-900/20 pt-2 text-[10px]">
                          <span className="text-slate-400">Billing Amount:</span>
                          <span className="font-bold text-amber-500">₹{amountInInr.toLocaleString()} INR</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-wider rounded-none text-xs transition-all shadow-lg"
                      >
                        Authorize Paytm Balance Deduction
                      </button>
                    </div>
                  )}
                </form>
              )}

              {/* DIRECT DEBIT / CREDIT CARD VIEW */}
              {selectedGateway === 'direct_card' && (
                <form onSubmit={(e) => handleCardPay(e, 'direct')} className="space-y-4">
                  <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-none flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-black text-blue-100 uppercase tracking-wider">Direct Merchant Card Terminal</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">PCI-DSS Level 1 Encrypted sovereign node clearing</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Card Network</label>
                        <select className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white focus:ring-1 focus:ring-amber-500/40 outline-none">
                          <option>Visa / CreditCard</option>
                          <option>MasterCard / CreditCard</option>
                          <option>RuPay / India Market</option>
                          <option>American Express / Elite</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="e.g. MARCUS JENKINS"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="•••• •••• •••• ••••"
                        className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none font-mono"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Expiry (MM/YY)</label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={handleExpiryChange}
                          placeholder="12/29"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none font-mono"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Security Code (CVV)</label>
                        <input
                          type="password"
                          value={cvv}
                          onChange={handleCvvChange}
                          placeholder="•••"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-none px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none font-mono"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-slate-100 hover:bg-white text-slate-950 font-black uppercase tracking-[0.2em] rounded-none transition-all shadow-xl text-xs mt-4"
                  >
                    Authorize Direct Card Charge
                  </button>
                </form>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="gateway-status"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="py-8 text-center"
            >
              {paymentStatus === 'success' ? (
                <div className="space-y-6">
                  {/* Success animation */}
                  <div className="w-16 h-16 bg-emerald-500/10 border-4 border-emerald-500 rounded-full flex items-center justify-center mx-auto text-emerald-500 shadow-2xl animate-bounce">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-emerald-400 uppercase tracking-tighter">PAYMENT SUCCESS</h3>
                    <p className="text-xs text-blue-200 mt-1 uppercase tracking-widest">Transaction Verified & Authorized</p>
                  </div>

                  {/* Receipt */}
                  <div className="bg-slate-950/70 border border-emerald-900/30 rounded-none p-5 text-left space-y-2.5 font-mono text-[11px] max-w-sm mx-auto text-blue-100 shadow-inner">
                    <div className="flex justify-between border-b border-blue-900/15 pb-1.5">
                      <span className="text-slate-500">PLAN:</span>
                      <span className="font-bold text-amber-400">{planName.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between border-b border-blue-900/15 pb-1.5">
                      <span className="text-slate-500">BILLING MODE:</span>
                      <span className="font-bold text-white">{selectedGateway.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between border-b border-blue-900/15 pb-1.5">
                      <span className="text-slate-500">AMOUNT CAPTURED:</span>
                      <span className="font-bold text-emerald-400">
                        {formatUsd(amountUsd)} <span className="text-[10px] text-slate-400">({formatInr(amountInInr)})</span>
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-blue-900/15 pb-1.5">
                      <span className="text-slate-500">REF TRANSACTION:</span>
                      <span className="text-blue-300">TXN-{(382000 + Math.floor(Math.random() * 500000))}</span>
                    </div>
                    <div className="flex justify-between pt-1 text-[8px] text-slate-500 uppercase tracking-widest">
                      <span>Gateway Node:</span>
                      <span>SECURE-LEDGER-V4.5</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest animate-pulse">
                    Finalizing Encrypted License Handshake...
                  </p>
                </div>
              ) : (
                <div className="space-y-6 max-w-sm mx-auto">
                  <div className="relative w-20 h-20 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-amber-500/10"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-t-amber-500 animate-spin"></div>
                    <div className="absolute inset-4 bg-slate-900 rounded-full flex items-center justify-center font-black text-xs text-amber-500 font-mono">
                      {progressStep * 25}%
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-amber-400 font-mono">SECURE SOVEREIGN HANDSHAKE ROUTER</h4>
                    <p className="text-xs text-blue-200 mt-2 min-h-12 leading-relaxed font-semibold">{statusMessage}</p>
                  </div>

                  <div className="w-full bg-slate-950/80 h-1 rounded-full overflow-hidden border border-blue-900/10">
                    <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${progressStep * 25}%` }}></div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer controls */}
      <div className="bg-slate-950/40 p-4 border-t border-blue-900/20 flex justify-between items-center text-[10px] font-bold text-slate-400">
        <button
          onClick={onCancel}
          disabled={paymentStatus === 'processing' || paymentStatus === 'verifying'}
          className="hover:text-rose-400 transition-colors uppercase tracking-widest font-black"
        >
          Cancel Transaction
        </button>
        <span className="uppercase tracking-widest opacity-60">PCI-DSS ISO 27001 SECURE</span>
      </div>
    </div>
  );
};
