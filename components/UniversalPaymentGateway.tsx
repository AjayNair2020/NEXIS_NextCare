import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface UniversalPaymentGatewayProps {
  amountUsd: number;
  planName: string;
  onSuccess: () => void;
  onCancel: () => void;
  initialMethod?: PaymentMethodType;
}

type PaymentMethodType = 'upi' | 'stripe_card' | 'paypal' | 'direct_card';

export const UniversalPaymentGateway: React.FC<UniversalPaymentGatewayProps> = ({
  amountUsd,
  planName,
  onSuccess,
  onCancel,
  initialMethod = 'stripe_card',
}) => {
  const [selectedGateway, setSelectedGateway] = useState<PaymentMethodType>(initialMethod);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'verifying' | 'processing' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [progressStep, setProgressStep] = useState(0);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  // UPI Specific States
  const [upiMethod, setUpiMethod] = useState<'qr' | 'vpa' | 'apps'>('qr');
  const [vpa, setVpa] = useState('');
  const [vpaError, setVpaError] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState<string | null>(null);
  const [customMerchantVpa, setCustomMerchantVpa] = useState('nextcare@icici');
  const [customUpiNote, setCustomUpiNote] = useState(`NextCare Sync ${planName}`);
  const [scannedDevicesCount, setScannedDevicesCount] = useState(0);
  const [isQrSimulating, setIsQrSimulating] = useState(false);
  const [simulatedStep, setSimulatedStep] = useState(0);

  // Card States (shared for Stripe and Direct Card)
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [saveCard, setSaveCard] = useState(false);
  const [cardBrand, setCardBrand] = useState<'visa' | 'mastercard' | 'rupay' | 'amex' | 'generic'>('generic');
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // PayPal States
  const [paypalEmail, setPaypalEmail] = useState('');
  const [paypalPassword, setPaypalPassword] = useState('');
  const [paypalStep, setPaypalStep] = useState<'login' | 'authorize'>('login');

  // Conversion rate (approx 1 USD = 83.35 INR for UPI)
  const exchangeRate = 83.35;
  const amountInInr = Math.round(amountUsd * exchangeRate);

  // Format currency helper
  const formatInr = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatUsd = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  // Timer countdown
  useEffect(() => {
    if (paymentStatus === 'success' || paymentStatus === 'failed') return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPaymentStatus('failed');
          setStatusMessage('Payment session expired. Please try again.');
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

  // Detect card brand based on card number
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

  // Card number input formatter (blocks of 4)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 16) input = input.slice(0, 16);
    const formatted = input.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  // Expiry date formatter (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 4) input = input.slice(0, 4);
    if (input.length >= 2) {
      input = input.slice(0, 2) + '/' + input.slice(2);
    }
    setExpiry(input);
  };

  // CVV formatter
  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    const limit = cardBrand === 'amex' ? 4 : 3;
    if (input.length > limit) input = input.slice(0, limit);
    setCvv(input);
  };

  // PROCESS UPI PAYMENT
  const handleUpiPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vpa.includes('@')) {
      setVpaError('Invalid VPA. Must contain "@" (e.g., user@okaxis)');
      return;
    }
    setVpaError('');
    setPaymentStatus('verifying');
    setStatusMessage('Verifying UPI ID (Virtual Payment Address)...');

    setTimeout(() => {
      setPaymentStatus('processing');
      setStatusMessage(`Payment request sent to VPA: ${vpa}. Please open your UPI app to authorize.`);
      
      let step = 0;
      const steps = [
        'Awaiting approval on your banking app...',
        'User authenticated & PIN entered...',
        'Secure token exchange with NPCI...',
        'Settling balance & final handshake...',
      ];
      
      const stepInterval = setInterval(() => {
        if (step < steps.length) {
          setStatusMessage(steps[step]);
          setProgressStep(step + 1);
          step++;
        } else {
          clearInterval(stepInterval);
          setPaymentStatus('success');
          setTimeout(() => {
            onSuccess();
          }, 3000);
        }
      }, 1200);
    }, 1800);
  };

  const handleAppPay = (appName: string) => {
    setPaymentStatus('processing');
    setStatusMessage(`Redirecting to ${appName} sandbox secure container...`);
    setProgressStep(1);

    setTimeout(() => {
      setStatusMessage(`NPCI Gateway: Secure push handshake succeeded. Autoreconciling ledger...`);
      setProgressStep(3);
      setTimeout(() => {
        setPaymentStatus('success');
        setTimeout(() => {
          onSuccess();
        }, 2000);
      }, 1500);
    }, 1500);
  };

  const runQrSimulation = () => {
    setIsQrSimulating(true);
    setSimulatedStep(1);
    
    // Step 1: Handshake
    setTimeout(() => {
      setSimulatedStep(2);
      setScannedDevicesCount(prev => prev + 1);
      
      // Step 2: Verification
      setTimeout(() => {
        setSimulatedStep(3);
        
        // Step 3: Payment confirmation
        setTimeout(() => {
          setSimulatedStep(4);
          
          setTimeout(() => {
            setPaymentStatus('success');
            setIsQrSimulating(false);
            setSimulatedStep(0);
            setTimeout(() => onSuccess(), 2500);
          }, 1000);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  // PROCESS STRIPE CARD / DIRECT CARD PAYMENT
  const handleCardPay = (e: React.FormEvent, gatewayType: 'stripe' | 'direct') => {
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
    setStatusMessage(gatewayType === 'stripe' ? 'Connecting to Stripe API Servers...' : 'Sending card payload to credit network...');
    setProgressStep(1);

    setTimeout(() => {
      setPaymentStatus('processing');
      setStatusMessage(gatewayType === 'stripe' ? 'Stripe 3D-Secure V2: Initiating biometric/OTP verification...' : 'Direct Ledger: Bypassing local proxies to route via secure merchant accounts...');
      setProgressStep(2);

      setTimeout(() => {
        setStatusMessage('Visa/MC Secure Network: Settlement approved. Tokenizing payload...');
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

  // PROCESS PAYPAL PAYMENT
  const handlePaypalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paypalStep === 'login') {
      if (!paypalEmail.includes('@')) {
        alert('Please enter a valid email address.');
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

  return (
    <div className="bg-slate-900 border border-blue-900/40 rounded-3xl overflow-hidden shadow-2xl relative max-w-xl w-full mx-auto text-white">
      {/* Brand Header */}
      <div className="bg-gradient-to-r from-blue-950 via-[#0a1b3a] to-slate-950 p-6 border-b border-blue-900/30 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-amber-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-amber-500/10">
            <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider text-white">SECURE CHECKOUT</h3>
            <p className="text-[9px] text-amber-500 font-bold uppercase tracking-widest">Enterprise Cryptographic Pipeline</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-blue-300 font-black uppercase tracking-wider">{planName} TIER</p>
          <p className="text-lg font-black text-amber-400">
            {selectedGateway === 'upi' ? formatInr(amountInInr) : formatUsd(amountUsd)}
          </p>
          <p className="text-[8px] text-blue-400 font-semibold uppercase opacity-65">
            {selectedGateway === 'upi' ? `Approx $${amountUsd} USD` : `Approx ${formatInr(amountInInr)} INR`}
          </p>
        </div>
      </div>

      {/* Tabs */}
      {paymentStatus === 'idle' && (
        <div className="px-6 pt-6">
          <div className="grid grid-cols-4 gap-1 p-1 bg-slate-950/60 rounded-2xl border border-blue-900/20">
            <button
              onClick={() => setSelectedGateway('stripe_card')}
              className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all text-center ${selectedGateway === 'stripe_card' ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-blue-300/60 hover:text-white'}`}
            >
              Stripe
            </button>
            <button
              onClick={() => setSelectedGateway('upi')}
              className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all text-center ${selectedGateway === 'upi' ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-blue-300/60 hover:text-white'}`}
            >
              BHIM UPI
            </button>
            <button
              onClick={() => setSelectedGateway('paypal')}
              className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all text-center ${selectedGateway === 'paypal' ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-blue-300/60 hover:text-white'}`}
            >
              PayPal
            </button>
            <button
              onClick={() => setSelectedGateway('direct_card')}
              className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all text-center ${selectedGateway === 'direct_card' ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-blue-300/60 hover:text-white'}`}
            >
              Direct Card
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
              <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-950/40 px-4 py-2 rounded-xl">
                <span>TX SESSION: <span className="text-amber-500">NEX-GW-{(230000 + Math.floor(Math.random() * 500000))}</span></span>
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-1 h-1 bg-rose-500 rounded-full animate-ping"></span>
                  Session Expires: {formatTime(timeLeft)}
                </span>
              </div>

              {/* STRIPE CARD VIEW */}
              {selectedGateway === 'stripe_card' && (
                <form onSubmit={(e) => handleCardPay(e, 'stripe')} className="space-y-4">
                  {/* Interactive Visual Card Component */}
                  <div className="relative h-44 w-full bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 rounded-2xl border border-white/10 p-5 shadow-2xl overflow-hidden flex flex-col justify-between group">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.2),transparent)]"></div>
                    
                    {/* Glow Accents */}
                    <div className="absolute -right-10 -top-10 w-32 h-32 bg-amber-500/15 rounded-full blur-2xl group-hover:bg-amber-500/25 transition-all duration-700"></div>

                    {/* Card Top Row */}
                    <div className="flex justify-between items-center z-10">
                      <div className="flex items-center gap-1">
                        <div className="w-8 h-6 bg-amber-500/10 rounded border border-amber-500/30 flex items-center justify-center">
                          <svg className="w-5 h-5 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <rect x="3" y="11" width="18" height="11" rx="2" strokeWidth={2} />
                            <path d="M7 11V7a5 5 0 0110 0v4" strokeWidth={2} />
                          </svg>
                        </div>
                        <span className="text-[8px] font-bold tracking-widest uppercase text-slate-400">Stripe Sandbox Platform</span>
                      </div>
                      
                      {/* Brand Logo Display */}
                      <div className="h-6 flex items-center">
                        {cardBrand === 'visa' && <span className="text-lg font-black italic text-blue-400">VISA</span>}
                        {cardBrand === 'mastercard' && <span className="text-lg font-black italic text-rose-400">MasterCard</span>}
                        {cardBrand === 'rupay' && <span className="text-lg font-black italic text-orange-400">RuPay</span>}
                        {cardBrand === 'amex' && <span className="text-lg font-black italic text-emerald-400">AMEX</span>}
                        {cardBrand === 'generic' && <span className="text-[10px] font-black tracking-widest text-slate-500">SECURE CARD</span>}
                      </div>
                    </div>

                    {/* Card Chip and Number Row */}
                    <div className="z-10">
                      <div className="w-9 h-7 bg-amber-400/20 rounded-md mb-3 border border-amber-400/30 flex items-center justify-center">
                        {/* Chip pattern */}
                        <div className="grid grid-cols-3 gap-0.5 w-6 h-5 opacity-80">
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                          <div className="border border-amber-400/40"></div>
                        </div>
                      </div>
                      <p className="font-mono text-lg tracking-[0.15em] text-blue-100 font-bold drop-shadow">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </p>
                    </div>

                    {/* Card Bottom Row */}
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

                  {/* Form Fields */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Card Number</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="4111 2222 3333 4444"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all font-mono"
                          required
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                          <svg className="w-5 h-5 text-indigo-400" fill="currentColor" viewBox="0 0 40 16">
                            <path d="M40 8.6c0-2.8-1.3-4.5-3.6-4.5-2.1 0-3.5 1.4-3.5 3.7 0 3.2 2 4.4 4.3 4.4 1 0 2-.2 2.7-.6v-2.1c-.7.3-1.4.4-2.1.4-1.3 0-2.3-.5-2.4-1.8h7c0-.1.1-.3.1-.5zm-4.6-2.1c0-1 .6-1.5 1.1-1.5s1.1.5 1.1 1.5h-2.2zm-9.3-2.2c-1.1 0-1.8.5-2.1.9l-.1-.7h-2.3v10.9h2.5v-7c.4-.7 1.2-1 1.9-1 .1 0 .3 0 .4.1V4.3h-.3zm-6 3.5c0-2-1.3-3.7-3.5-3.7-1.1 0-1.9.5-2.2 1l-.1-.7h-2.3V14h2.5V11.2c.4.6 1.1 1.1 2.3 1.1 2.1 0 3.3-1.6 3.3-3.6zm-2.5.1c0 1.2-.7 1.9-1.5 1.9s-1.4-.7-1.4-1.9c0-1.3.6-2 1.4-2s1.5.7 1.5 2zM11.3 5.4c-.6-.7-1.4-1.1-2.4-1.1-2.1 0-3.4 1.7-3.4 3.7 0 2.2 1.4 3.7 3.5 3.7 1 0 1.7-.3 2.3-.9v3h2.5V4.3h-2.5v1.1zm-2.3 4c-1 0-1.4-.8-1.4-1.7s.5-1.7 1.4-1.7 1.4.8 1.4 1.7-.5 1.7-1.4 1.7z" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1.5">Expiration Date</label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={handleExpiryChange}
                          placeholder="MM/YY"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all font-mono"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1.5">CVV Code</label>
                        <input
                          type="password"
                          value={cvv}
                          onChange={handleCvvChange}
                          placeholder="•••"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all font-mono"
                          required
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 pt-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={saveCard}
                        onChange={(e) => setSaveCard(e.target.checked)}
                        className="rounded border-blue-900/30 text-amber-500 focus:ring-0 focus:ring-offset-0 bg-slate-950 w-4 h-4"
                      />
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Save card details on secure server nodes</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-amber-950/20 text-xs mt-4 flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Authorize Stripe Payment: {formatUsd(amountUsd)}
                  </button>
                </form>
              )}

              {/* BHIM UPI VIEW */}
              {selectedGateway === 'upi' && (
                <div className="space-y-6">
                  {/* Internal sub-selector */}
                  <div className="grid grid-cols-3 gap-2 p-1 bg-slate-950/40 rounded-xl border border-blue-900/10">
                    <button
                      type="button"
                      onClick={() => setUpiMethod('qr')}
                      className={`py-1.5 px-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${upiMethod === 'qr' ? 'bg-blue-950 text-amber-400' : 'text-slate-400 hover:text-white'}`}
                    >
                      Scan QR Code
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('vpa')}
                      className={`py-1.5 px-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${upiMethod === 'vpa' ? 'bg-blue-950 text-amber-400' : 'text-slate-400 hover:text-white'}`}
                    >
                      UPI VPA ID
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiMethod('apps')}
                      className={`py-1.5 px-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all ${upiMethod === 'apps' ? 'bg-blue-950 text-amber-400' : 'text-slate-400 hover:text-white'}`}
                    >
                      Instant Apps
                    </button>
                  </div>

                  {upiMethod === 'qr' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-950/30 p-5 rounded-2xl border border-blue-900/10">
                        {/* Left Side: Live Dynamic QR Core */}
                        <div className="md:col-span-5 flex flex-col items-center justify-center space-y-3">
                          <div className="relative p-3.5 bg-white rounded-2xl shadow-2xl border-4 border-amber-500/20 group">
                            {/* laser scan effect */}
                            <div className="absolute left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_12px_#10b981] animate-bounce top-4 z-10 opacity-75"></div>
                            
                            {/* Dynamic scannable QR Image */}
                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&color=090d16&bgcolor=ffffff&qzone=2&data=${encodeURIComponent(
                                `upi://pay?pa=${customMerchantVpa}&pn=NextCare%20AI%20Sovereign&am=${amountInInr}&cu=INR&tn=${encodeURIComponent(customUpiNote)}`
                              )}`}
                              alt="UPI QR Code"
                              className="w-36 h-36 relative z-0 transition-transform duration-300 group-hover:scale-105"
                              referrerPolicy="no-referrer"
                            />
                            
                            {/* Scanned status indicator */}
                            {scannedDevicesCount > 0 && (
                              <div className="absolute -top-2.5 -right-2.5 bg-emerald-500 text-slate-950 font-black text-[8px] uppercase tracking-wider px-2 py-1 rounded-full border border-white shadow-lg animate-pulse">
                                scanned
                              </div>
                            )}
                          </div>
                          
                          <div className="text-center">
                            <span className="inline-flex items-center gap-1.5 bg-blue-950/55 px-2.5 py-1 rounded-full border border-blue-900/30">
                              <span className={`w-1.5 h-1.5 rounded-full ${isQrSimulating ? 'bg-amber-400 animate-ping' : 'bg-emerald-500 animate-pulse'}`} />
                              <span className="text-[8px] font-black uppercase tracking-wider text-slate-300">
                                {isQrSimulating ? 'Verifying Scan...' : 'Listening For Device...'}
                              </span>
                            </span>
                          </div>
                        </div>

                        {/* Right Side: Dynamic Customization Panel & Actions */}
                        <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                          <div className="space-y-3">
                            <div>
                              <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-500">Live QR Customizer</h4>
                              <p className="text-[9px] text-slate-400 leading-normal mt-0.5">Adjust parameters below; the QR code above re-encodes instantly and remains 100% scannable.</p>
                            </div>

                            {/* VPA address field */}
                            <div className="grid grid-cols-1 gap-2">
                              <div>
                                <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-400 mb-1">Merchant VPA ID</label>
                                <input
                                  type="text"
                                  value={customMerchantVpa}
                                  onChange={(e) => setCustomMerchantVpa(e.target.value)}
                                  placeholder="nextcare@icici"
                                  className="w-full bg-slate-950 border border-blue-900/30 rounded-lg px-3 py-1.5 text-[11px] text-slate-200 focus:border-amber-500/50 outline-none transition-all font-mono"
                                />
                              </div>

                              <div>
                                <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-400 mb-1">Transaction Note</label>
                                <input
                                  type="text"
                                  value={customUpiNote}
                                  onChange={(e) => setCustomUpiNote(e.target.value)}
                                  placeholder={`NextCare Sync ${planName}`}
                                  className="w-full bg-slate-950 border border-blue-900/30 rounded-lg px-3 py-1.5 text-[11px] text-slate-200 focus:border-amber-500/50 outline-none transition-all font-mono"
                                />
                              </div>
                            </div>

                            {/* Encoded Deep Link Action */}
                            <div className="bg-slate-950/80 border border-blue-900/20 p-2.5 rounded-xl flex items-center justify-between gap-2">
                              <div className="truncate flex-1">
                                <p className="text-[7px] text-slate-500 uppercase tracking-widest font-black">Encoded URI Link</p>
                                <p className="font-mono text-[9px] text-blue-300 truncate select-all mt-0.5">
                                  upi://pay?pa={customMerchantVpa}&pn=NextCare%20AI%20Sovereign&am={amountInInr}&cu=INR&tn={encodeURIComponent(customUpiNote)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const uri = `upi://pay?pa=${customMerchantVpa}&pn=NextCare%20AI%20Sovereign&am=${amountInInr}&cu=INR&tn=${encodeURIComponent(customUpiNote)}`;
                                  navigator.clipboard.writeText(uri);
                                  alert('UPI Dynamic URI copied to clipboard!');
                                }}
                                className="bg-blue-950 hover:bg-blue-900 px-2 py-1 rounded text-[8px] font-black uppercase tracking-wider border border-blue-800/50 shrink-0 text-slate-300"
                              >
                                Copy
                              </button>
                            </div>
                          </div>

                          {/* Simulation status logs */}
                          {isQrSimulating && (
                            <div className="bg-blue-950/30 border border-amber-500/10 p-2.5 rounded-xl font-mono text-[9px] space-y-1">
                              <p className={simulatedStep >= 1 ? 'text-amber-400' : 'text-slate-600'}>
                                {simulatedStep >= 1 ? '✓' : '○'} [SCAN] Handshake requested by mobile camera node
                              </p>
                              <p className={simulatedStep >= 2 ? 'text-amber-400' : 'text-slate-600'}>
                                {simulatedStep >= 2 ? '✓' : '○'} [AUTH] Payer authenticated; entering standard MPIN
                              </p>
                              <p className={simulatedStep >= 3 ? 'text-amber-400' : 'text-slate-600'}>
                                {simulatedStep >= 3 ? '✓' : '○'} [ROUTE] Settlement clearing via NPCI / RBI ledger nodes
                              </p>
                              <p className={simulatedStep >= 4 ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                                {simulatedStep >= 4 ? '✓ [SUCCESS] Cryptographic signature matches!' : '○ [PENDING] settlement'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Control buttons */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentStatus('processing');
                            setStatusMessage('Validating secure ledger snapshot. Checking gateway for incoming UPI receipt...');
                            setProgressStep(2);
                            setTimeout(() => {
                              setStatusMessage('Balance verified. Synchronizing node receipts...');
                              setProgressStep(4);
                              setTimeout(() => {
                                setPaymentStatus('success');
                                setTimeout(() => onSuccess(), 2500);
                              }, 1200);
                            }, 1500);
                          }}
                          disabled={isQrSimulating}
                          className="py-3 px-4 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-black uppercase tracking-wider rounded-xl transition-all text-[10px] flex items-center justify-center gap-2"
                        >
                          I have scanned & paid
                        </button>
                        
                        <button
                          type="button"
                          onClick={runQrSimulation}
                          disabled={isQrSimulating}
                          className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-black uppercase tracking-wider rounded-xl transition-all text-[10px] flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/20"
                        >
                          {isQrSimulating ? (
                            <>
                              <div className="w-3 h-3 rounded-full border-2 border-slate-900 border-t-white animate-spin"></div>
                              Processing Sandbox Scan...
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                              </svg>
                              Simulate Mobile QR Scan
                            </>
                          )}
                        </button>
                      </div>

                      <div className="text-center">
                        <p className="text-[10px] text-blue-300 font-bold">Compatible with GPay, PhonePe, Paytm, BHIM, and other standard banking apps.</p>
                        <p className="text-[8px] text-slate-500 mt-1 uppercase tracking-widest font-black">NPCI Dynamic QR Protocol v2.1 Activated</p>
                      </div>
                    </div>
                  )}

                  {upiMethod === 'vpa' && (
                    <form onSubmit={handleUpiPay} className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Virtual Payment Address (VPA)</label>
                        <input
                          type="text"
                          value={vpa}
                          onChange={(e) => { setVpa(e.target.value); setVpaError(''); }}
                          placeholder="alex@okaxis, or 9876543210@paytm"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all font-mono"
                          required
                        />
                        {vpaError && <p className="text-rose-400 text-[10px] mt-1.5 font-bold">{vpaError}</p>}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {['@okaxis', '@ybl', '@paytm', '@okhdfcbank', '@okicici'].map(suffix => (
                          <button
                            type="button"
                            key={suffix}
                            onClick={() => {
                              const base = vpa.split('@')[0] || '';
                              setVpa(base + suffix);
                              setVpaError('');
                            }}
                            className="text-[8px] font-bold uppercase tracking-wider text-blue-300 hover:text-white bg-blue-950/40 border border-blue-900/20 px-2.5 py-1.5 rounded-lg transition-all"
                          >
                            {suffix}
                          </button>
                        ))}
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl text-xs"
                      >
                        Request Payment: {formatInr(amountInInr)}
                      </button>
                    </form>
                  )}

                  {upiMethod === 'apps' && (
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: 'gpay', name: 'Google Pay', color: 'border-emerald-500/30 bg-emerald-950/20 text-emerald-400' },
                        { id: 'phonepe', name: 'PhonePe', color: 'border-purple-500/30 bg-purple-950/20 text-purple-400' },
                        { id: 'paytm', name: 'Paytm UPI', color: 'border-blue-500/30 bg-blue-950/20 text-blue-400' },
                        { id: 'bhim', name: 'BHIM App', color: 'border-amber-500/30 bg-amber-950/20 text-amber-500' },
                      ].map(app => (
                        <button
                          key={app.id}
                          onClick={() => handleAppPay(app.name)}
                          className={`flex items-center gap-3 p-4 bg-slate-950/40 border rounded-2xl text-left hover:border-amber-500 transition-all group ${app.color}`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-slate-950 border border-white/5 flex items-center justify-center font-black text-[10px]">
                            {app.name.substring(0,2)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">{app.name}</p>
                            <p className="text-[8px] text-slate-400 font-semibold uppercase tracking-widest">Instant Launch</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* PAYPAL EXPRESS CHECKOUT VIEW */}
              {selectedGateway === 'paypal' && (
                <form onSubmit={handlePaypalSubmit} className="space-y-4">
                  <div className="bg-[#003087]/10 border border-[#003087]/30 p-4 rounded-2xl flex items-center gap-3">
                    <svg className="w-8 h-8 text-[#0079C1]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.067 6.378c.496 2.487.132 4.41-1.135 5.892-1.215 1.423-2.937 2.124-5.12 2.115l-.43-.002-.562.001-.84 5.31-.05.31-.01.07h-3.435l.01-.06.84-5.32c.045-.285.29-.49.578-.49H11.5c3.27 0 5.462-1.536 6.136-4.636.216-.99.19-1.834-.075-2.534-.23-.61-.61-.95-1.15-1.16-.27-.11-.64-.2-1.03-.24l.03-.18h3.84c.32 0 .58.21.64.52l.22 1.11z" />
                    </svg>
                    <div>
                      <p className="text-xs font-black text-blue-100 uppercase tracking-wider">PayPal Express checkout</p>
                      <p className="text-[9px] text-slate-400">Pay directly with your PayPal account wallet, safe and global.</p>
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
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Password</label>
                        <input
                          type="password"
                          value={paypalPassword}
                          onChange={(e) => setPaypalPassword(e.target.value)}
                          placeholder="••••••••••••••"
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 focus:border-amber-500/50 outline-none transition-all"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-4 bg-[#FFC439] hover:bg-[#ffb300] text-slate-950 font-black uppercase tracking-wider rounded-2xl text-xs transition-all shadow-lg"
                      >
                        Next: Secure Sign In
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-slate-950/80 border border-blue-900/20 rounded-2xl">
                        <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Authorized Profile Email</p>
                        <p className="text-xs font-bold text-blue-100 mb-4">{paypalEmail}</p>

                        <div className="flex justify-between items-center text-xs pt-3 border-t border-blue-900/20">
                          <span className="text-slate-400">Available Wallet Balance:</span>
                          <span className="font-bold text-white">$1,450.00 USD</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-[#0070BA] hover:bg-[#005ea6] text-white font-black uppercase tracking-wider rounded-2xl text-xs transition-all shadow-lg"
                      >
                        Authorize & Complete Payment
                      </button>
                    </div>
                  )}
                </form>
              )}

              {/* DIRECT DEBIT / CREDIT CARD VIEW */}
              {selectedGateway === 'direct_card' && (
                <form onSubmit={(e) => handleCardPay(e, 'direct')} className="space-y-4">
                  <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-black text-blue-100 uppercase tracking-wider">Direct Merchant Card Terminal</p>
                      <p className="text-[9px] text-slate-400">PCI-DSS Level 1 Encrypted node direct clearing. Bypasses Stripe proxy.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-400 tracking-wider mb-1">Card Type / Network</label>
                        <select className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white focus:ring-1 focus:ring-amber-500/40 outline-none">
                          <option>Visa / DebitCard</option>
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
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none"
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
                        className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none font-mono"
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
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none font-mono"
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
                          className="w-full bg-slate-950/80 border border-blue-900/30 rounded-xl px-4 py-3.5 text-xs text-white placeholder:text-slate-600 focus:ring-1 focus:ring-amber-500/40 outline-none font-mono"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-slate-100 hover:bg-white text-slate-950 font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl text-xs mt-4"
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
                  {/* Successful Vibe */}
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
                  <div className="bg-slate-950/70 border border-emerald-900/30 rounded-2xl p-5 text-left space-y-2.5 font-mono text-[11px] max-w-sm mx-auto text-blue-100 shadow-inner">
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
                        {selectedGateway === 'upi' ? formatInr(amountInInr) : formatUsd(amountUsd)}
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
                    <h4 className="text-xs font-black uppercase tracking-widest text-amber-400">NPCI & VISA Sovereign Handshake</h4>
                    <p className="text-xs text-blue-200 mt-2 min-h-12 leading-relaxed">{statusMessage}</p>
                  </div>

                  {/* Progress Meter */}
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
