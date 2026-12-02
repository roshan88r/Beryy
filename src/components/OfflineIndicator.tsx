import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl border-2 border-[#4A3525] bg-[#FFFDF5] px-3.5 py-2 text-xs font-bold text-[#4A3525] shadow-md"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-[#D97706]" />
      <span>Offline Mode · Ready to play</span>
    </div>
  );
};
