import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[max(4.75rem,calc(env(safe-area-inset-top)+4rem))] left-1/2 -translate-x-1/2 z-50 flex items-center justify-center gap-2 rounded-2xl sm:rounded-full max-w-[calc(100vw-24px)] bg-[#1f2448]/92 border border-[#ffc060]/55 px-4 py-2 text-[13px] font-medium text-[#ffe4a8] text-center backdrop-blur-md shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline mode — saved routines still work</span>
    </div>
  );
}
