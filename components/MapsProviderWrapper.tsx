import React, { createContext, useContext, useEffect } from 'react';
import { APIProvider, useApiLoadingStatus, APILoadingStatus } from '@vis.gl/react-google-maps';
import { getGoogleMapsApiKey, hasValidGoogleMapsKey } from '../utils/mapsConfig';

const MapsProvidedContext = createContext<boolean>(false);
const MapsUserEmailContext = createContext<string | undefined>(undefined);

export const useMapsUserEmail = (): string | undefined => useContext(MapsUserEmailContext);

const MapsQuotaMonitor: React.FC = () => {
  const status = useApiLoadingStatus();

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [status]);

  return null;
};

export const MapsProviderRoot: React.FC<{ children: React.ReactNode; userEmail?: string }> = ({
  children,
  userEmail,
}) => {
  const apiKey = getGoogleMapsApiKey();
  const isProvided = useContext(MapsProvidedContext);

  if (isProvided || !hasValidGoogleMapsKey()) {
    return <MapsUserEmailContext.Provider value={userEmail}>{children}</MapsUserEmailContext.Provider>;
  }

  return (
    <MapsProvidedContext.Provider value={true}>
      <MapsUserEmailContext.Provider value={userEmail}>
        <APIProvider apiKey={apiKey} version="weekly" language="en" region="US">
          <MapsQuotaMonitor />
          {children}
        </APIProvider>
      </MapsUserEmailContext.Provider>
    </MapsProvidedContext.Provider>
  );
};

export const EnsureMapsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isProvided = useContext(MapsProvidedContext);
  const apiKey = getGoogleMapsApiKey();

  if (isProvided || !hasValidGoogleMapsKey()) {
    return <>{children}</>;
  }

  return (
    <MapsProvidedContext.Provider value={true}>
      <APIProvider apiKey={apiKey} version="weekly" language="en" region="US">
        <MapsQuotaMonitor />
        {children}
      </APIProvider>
    </MapsProvidedContext.Provider>
  );
};

export const MapsKeyMissingSplash: React.FC<{ title?: string; compact?: boolean }> = ({
  title = 'Google Maps API Key Required',
  compact = false,
}) => {
  if (compact) {
    return (
      <div className="w-full h-full min-h-[160px] flex flex-col items-center justify-center p-4 text-center bg-slate-900 text-white rounded-none border border-blue-500/20">
        <p className="text-[10px] font-black uppercase tracking-wider text-blue-400 mb-1">{title}</p>
        <p className="text-[10px] text-slate-300 leading-relaxed">
          Configure <code className="text-white">VITE_GOOGLE_MAPS_API_KEY</code> in Settings &rarr; Secrets.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-white rounded-none font-sans">
      <div className="max-w-md bg-slate-800/80 backdrop-blur-md p-6 rounded-none border border-blue-500/20 shadow-2xl">
        <h3 className="text-base font-black uppercase tracking-wider text-blue-400 mb-2">{title}</h3>
        <p className="text-xs text-slate-300 font-medium mb-4 leading-relaxed">
          To enable Google Maps across all panels for Super Admin oversight, configure your Google Maps API key.
        </p>
        <div className="text-left bg-slate-950/70 p-4 rounded-none border border-slate-800 text-[11px] leading-relaxed font-mono">
          <p className="mb-1.5 font-sans font-bold text-blue-300 uppercase tracking-wider">Setup Steps:</p>
          <p className="mb-1">
            <strong>1.</strong>{' '}
            <a
              href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline"
            >
              Get an API Key
            </a>
          </p>
          <p className="text-slate-400">
            <strong>2.</strong> Add <code className="text-white">VITE_GOOGLE_MAPS_API_KEY</code> or{' '}
            <code className="text-white">GOOGLE_MAPS_PLATFORM_KEY</code> in Settings &rarr; Secrets.
          </p>
        </div>
      </div>
    </div>
  );
};
