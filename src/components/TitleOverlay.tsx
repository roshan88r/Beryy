import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { DIFFICULTIES, DifficultyId } from '../game/types';
import { BerrySvg, PineconeSvg, StarSvg, TitleLockupSvg } from './GameIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleOverlayProps {
  difficulty: DifficultyId;
  bestScore: number;
  muted: boolean;
  onSelectDifficulty: (diff: DifficultyId) => void;
  onStart: () => void;
  onToggleMute: () => void;
}

const DIFFICULTY_LIST: DifficultyId[] = ['sprout', 'meadow', 'hopper'];

export function TitleOverlay({
  difficulty,
  bestScore,
  muted,
  onSelectDifficulty,
  onStart,
  onToggleMute,
}: TitleOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      {/* Top right quiet sound control + install button + best score text */}
      <div className="flex items-center justify-between gap-2">
        <div className="pointer-events-auto text-sm font-semibold text-[#4A3525]">
          {bestScore > 0 ? (
            <span className="rounded-lg border-2 border-[#C8B38E] bg-[#FFFDF5] px-3 py-1.5 shadow-sm tabular-nums">
              Best Score: {bestScore.toLocaleString()}
            </span>
          ) : (
            <span />
          )}
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Turn sound on' : 'Mute sound'}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#C8B38E] bg-[#FFFDF5] text-[#4A3525] shadow-sm transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Upper-center calm sky staging area — leaves lower meadow & Pip fully visible! */}
      <div className="mx-auto -mt-6 flex w-full max-w-xl flex-col items-center text-center sm:-mt-10">
        <div className="animate-gentle-bob w-full max-w-[460px] px-2">
          <TitleLockupSvg className="h-auto w-full drop-shadow-sm" />
        </div>

        {/* One-line kid-friendly visual rule cue */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm font-bold text-[#4A3525] sm:text-base">
          <span className="inline-flex items-center gap-1.5">
            <BerrySvg className="h-5 w-5" />
            <StarSvg className="h-5 w-5" />
            <span>Catch Treats</span>
          </span>
          <span aria-hidden="true" className="text-[#8B6F52]">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <PineconeSvg className="h-5 w-5" />
            <span>Hop Over Pinecones</span>
          </span>
        </div>

        {/* Clean segmented 3-mode selector */}
        <div
          role="radiogroup"
          aria-label="Choose game speed"
          className="pointer-events-auto mt-5 grid w-full max-w-md grid-cols-3 gap-1.5 rounded-2xl border-2 border-[#C8B38E] bg-[#FFFDF5] p-1.5 shadow-sm"
        >
          {DIFFICULTY_LIST.map((id) => {
            const cfg = DIFFICULTIES[id];
            const active = difficulty === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectDifficulty(id)}
                className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                  active
                    ? 'bg-[#F59E0B] text-[#3B2312] shadow-xs'
                    : 'text-[#5C4433] hover:bg-[#F5ECD8]'
                }`}
              >
                <span className="whitespace-nowrap text-xs font-extrabold sm:text-sm">
                  {cfg.label}
                </span>
                <span
                  className={`mt-0.5 whitespace-nowrap text-[11px] font-semibold ${
                    active ? 'text-[#4A2E14]' : 'text-[#846A50]'
                  }`}
                >
                  {cfg.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Single bold primary Start CTA */}
        <button
          type="button"
          onClick={onStart}
          className="pointer-events-auto mt-5 inline-flex min-h-[54px] min-w-[216px] items-center justify-center whitespace-nowrap rounded-2xl border-2 border-[#4A3525] bg-[#E63946] px-8 py-3 font-display text-2xl font-extrabold tracking-tight text-[#FFFDF5] shadow-[0_5px_0_#4A3525] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#D62839] active:translate-y-1 active:shadow-[0_1px_0_#4A3525] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3525]"
        >
          Play Now
        </button>
      </div>

      {/* Bottom single flat control-hint line */}
      <div className="mx-auto mb-1 text-center">
        <p className="inline-block rounded-xl border border-[#D8C5A2] bg-[#FFFDF5]/95 px-4 py-1.5 text-xs font-semibold text-[#4A3525] shadow-xs sm:text-sm">
          Arrow Keys / Drag Move · Space Hop · Esc Pause
        </p>
      </div>
    </div>
  );
}
