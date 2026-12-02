import React from 'react';
import { ArrowUp, Pause, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import { BerrySvg, HeartSvg, StarSvg } from './GameIcons';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onHopButton: () => void;
}

export function GameHud({
  hud,
  muted,
  onPause,
  onToggleMute,
  onHopButton,
}: GameHudProps) {
  const feverPercent = hud.feverActive
    ? Math.round(hud.feverTimeRatio * 100)
    : Math.min(100, Math.round((hud.feverProgress / 10) * 100));

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top perimeter HUD bar — world-matched solid parchment clusters, zero backdrop-blur */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        {/* Left: Score & Meadow Chapter */}
        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#C8B38E] bg-[#FFFDF5] px-3.5 py-2 shadow-sm">
          <BerrySvg className="h-7 w-7 shrink-0" />
          <div className="leading-tight">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-extrabold text-[#3B2A1E] tabular-nums sm:text-3xl">
                {hud.score.toLocaleString()}
              </span>
              {hud.combo >= 3 && (
                <span className="text-xs font-extrabold text-[#D97706] tabular-nums">
                  {hud.combo}x Streak
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7A5F47]">
              <span>{hud.levelName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Best {hud.bestScore.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Center: Sunny Party meter (compact, unobtrusive) */}
        <div className="hidden flex-col items-center rounded-2xl border-2 border-[#C8B38E] bg-[#FFFDF5] px-3.5 py-2 shadow-sm md:flex">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#4A3525]">
            <StarSvg className="h-4 w-4" />
            <span>{hud.feverActive ? 'Sunny Party!' : 'Sunny Party'}</span>
            <span aria-hidden="true" className="text-[#9E8468]">
              ·
            </span>
            <span className="tabular-nums text-[#8B6843]">
              {hud.feverActive ? 'Active' : `${hud.feverProgress}/10`}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 w-36 overflow-hidden rounded-full border border-[#D4BFA0] bg-[#F3E9D6]">
            <div
              className={`h-full rounded-full transition-transform duration-150 origin-left ${
                hud.feverActive ? 'bg-[#F59E0B]' : 'bg-[#65A30D]'
              }`}
              style={{ transform: `scaleX(${Math.max(0.02, feverPercent / 100)})` }}
            />
          </div>
        </div>

        {/* Right: Hearts + Sound + Pause */}
        <div className="flex items-center gap-2">
          <div
            aria-label={`${hud.hearts} of ${hud.maxHearts} hearts remaining`}
            className="flex items-center gap-1 rounded-2xl border-2 border-[#C8B38E] bg-[#FFFDF5] px-3 py-2 shadow-sm"
          >
            {Array.from({ length: hud.maxHearts }, (_, i) => (
              <HeartSvg
                key={i}
                filled={i < hud.hearts}
                className="h-5 w-5 sm:h-6 sm:w-6"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Turn sound on' : 'Mute sound'}
            className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#C8B38E] bg-[#FFFDF5] text-[#4A3525] shadow-sm transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#C8B38E] bg-[#FFFDF5] text-[#4A3525] shadow-sm transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Bottom-right kid-friendly Hop button for effortless touch & mouse play */}
      <div className="flex items-end justify-end">
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            onHopButton();
          }}
          aria-label="Hop"
          className="pointer-events-auto flex h-15 min-w-[84px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#4A3525] bg-[#F59E0B] px-4 font-display text-lg font-extrabold text-[#3B2312] shadow-[0_4px_0_#4A3525] transition-transform duration-100 hover:bg-[#FBBF24] active:translate-y-1 active:shadow-[0_1px_0_#4A3525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A3525]"
        >
          <ArrowUp className="h-5 w-5 stroke-[3]" />
          <span>Hop</span>
        </button>
      </div>
    </div>
  );
}
