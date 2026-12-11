import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface CertificateQrCodeProps {
  value: string;
  size?: number;
  className?: string;
  darkColor?: string;
  lightColor?: string;
}

const CertificateQrCode: React.FC<CertificateQrCodeProps> = ({
  value,
  size = 120,
  className = '',
  darkColor = '#0f172a',
  lightColor = '#ffffff'
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      color: {
        dark: darkColor,
        light: lightColor
      }
    })
      .then((url) => {
        if (isMounted) setDataUrl(url);
      })
      .catch((err) => {
        console.error('Error generating QR code:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [value, size, darkColor, lightColor]);

  if (!dataUrl) {
    return (
      <div 
        style={{ width: size, height: size }} 
        className={`flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-none animate-pulse ${className}`}
      >
        <span className="text-[9px] font-mono text-slate-400">Generating QR...</span>
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code for ${value}`}
      width={size}
      height={size}
      className={`rounded-none shadow-sm ${className}`}
    />
  );
};

export default CertificateQrCode;
