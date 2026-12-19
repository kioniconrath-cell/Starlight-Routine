import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [showGuide]);

  if (isInstalled) return null;

  const handlePress = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handlePress}
        aria-label="Get phone app"
        className={`btn-glass flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[42px] px-3.5 text-[13px] font-medium' : 'min-h-[46px] px-5 text-[15px] font-semibold'
        }`}
      >
        {isInstallable ? (
          <Download className="w-4 h-4 text-[#7cf5be]" />
        ) : (
          <Smartphone className="w-4 h-4 text-[#ffd07d]" />
        )}
        <span className={compact ? 'hidden sm:inline' : ''}>
          {isInstallable ? 'Install App' : isIOS ? 'Get on iPhone' : 'Phone App'}
        </span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install Starlight Routine on your phone"
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] bg-[#030612]/76 backdrop-blur-md"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="glass-card w-full max-w-md max-vh-modal overflow-y-auto modal-scroll p-5 sm:p-6 flex flex-col gap-4 text-start"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Starlight Routine app icon"
                  className="w-12 h-12 rounded-2xl shrink-0"
                />
                <div>
                  <h2 className="text-xl font-semibold text-[#f5f3ff] leading-tight">
                    Add Starlight to Your Phone
                  </h2>
                  <p className="text-[13px] text-[#bfc6e8]">
                    Installs full-screen with no app store needed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="btn-glass w-9 h-9 !p-0 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-[15px] text-[#e6ebff]">
              <div className="choice-card p-3.5 space-y-1">
                <div className="text-[14px] font-semibold text-[#ffd07d] flex items-center gap-2">
                  <Share className="w-4 h-4" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <p className="text-[14px] text-[#c8cfee] leading-snug">
                  1. Open this published link in <strong>Safari</strong>.<br />
                  2. Tap the <strong>Share</strong> button at the bottom.<br />
                  3. Scroll down and tap <strong>Add to Home Screen</strong>.
                </p>
              </div>

              <div className="choice-card p-3.5 space-y-1">
                <div className="text-[14px] font-semibold text-[#7cf5be] flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  <span>Android (Chrome)</span>
                </div>
                <p className="text-[14px] text-[#c8cfee] leading-snug">
                  1. Open this published link in <strong>Chrome</strong>.<br />
                  2. Tap the <strong>⋮ menu</strong> at the top-right.<br />
                  3. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-primary min-h-[46px] text-[16px] cursor-pointer"
            >
              Got it
            </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
