import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePWAInstall } from '../hooks/usePWA';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useApp();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#064E3B] text-[#FAF9F4] hover:bg-[#0B6B50] dark:bg-[#D4AF37] dark:text-[#101B17] dark:hover:bg-[#E2C35D] transition-colors font-medium ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs'
        }`}
      >
        <Download className="h-3.5 w-3.5" />
        <span>{t('installApp')}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#E3DFD2] dark:border-[#233830] px-3 py-1.5 text-xs font-medium text-[#202820] dark:text-[#F1F0EA] hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27] transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t('installIOS')}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl bg-[#FFFFFF] dark:bg-[#15241F] border border-[#E3DFD2] dark:border-[#233830] p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                  Install NOOR on iPhone or iPad
                </h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="p-1 text-[#566159] dark:text-[#A4B5AC] hover:text-[#202820] dark:hover:text-[#F1F0EA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm text-[#566159] dark:text-[#A4B5AC] list-decimal list-inside leading-relaxed">
                <li>Tap the <strong>Share</strong> icon in Safari’s toolbar.</li>
                <li>Scroll down and select <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch NOOR fullscreen offline.</li>
              </ol>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-[#064E3B] py-2.5 text-sm font-medium text-[#FAF9F4] hover:bg-[#0B6B50] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
