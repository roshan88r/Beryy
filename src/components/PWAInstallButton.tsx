import React, { useState } from 'react';
import { Download, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="pointer-events-auto inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#4A3525] bg-[#F59E0B] px-3.5 text-sm font-extrabold text-[#3B2312] shadow-sm transition-transform duration-150 hover:scale-[1.03] hover:bg-[#FBBF24] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A3525]"
      >
        <Download className="h-4 w-4 shrink-0 stroke-[2.5]" />
        <span>Install Game</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="pointer-events-auto inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#C8B38E] bg-[#FFFDF5] px-3.5 text-sm font-bold text-[#4A3525] shadow-sm transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
        >
          <Share className="h-4 w-4 shrink-0" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#2E2016]/50 p-4"
          >
            <div className="w-full max-w-sm rounded-3xl border-[3px] border-[#4A3525] bg-[#FFFDF5] p-6 text-left shadow-xl">
              <h3
                id="ios-install-title"
                className="font-display text-2xl font-extrabold text-[#3B2A1E]"
              >
                Install on iPhone or iPad
              </h3>
              <ol className="mt-3 space-y-2 text-sm font-medium text-[#5C4433]">
                <li>
                  1. Tap the <strong className="font-bold text-[#3B2A1E]">Share</strong> button in
                  the Safari toolbar.
                </li>
                <li>
                  2. Scroll down and tap{' '}
                  <strong className="font-bold text-[#3B2A1E]">Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong className="font-bold text-[#3B2A1E]">Add</strong> to play full
                  screen offline.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-2xl border-2 border-[#4A3525] bg-[#F59E0B] py-2 text-sm font-extrabold text-[#3B2312] transition-colors hover:bg-[#FBBF24]"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
