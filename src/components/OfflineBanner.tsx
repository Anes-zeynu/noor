import React from 'react';
import { WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useOnlineStatus } from '../hooks/usePWA';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useApp();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#8C6D11] px-3.5 py-2 text-xs font-medium text-[#FAF9F4] shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>{t('offlineNotice')}</span>
    </div>
  );
};
