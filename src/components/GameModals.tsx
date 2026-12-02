import React from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import { StarSvg } from './GameIcons';

interface PauseModalProps {
  muted: boolean;
  onResume: () => void;
  onRestart: () => void;
  onBackToTitle: () => void;
  onToggleMute: () => void;
}

export function PauseModal({
  muted,
  onResume,
  onRestart,
  onBackToTitle,
  onToggleMute,
}: PauseModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="absolute inset-0 z-20 flex items-center justify-center bg-[#2E2016]/45 p-4"
    >
      <div className="w-full max-w-sm rounded-3xl border-[3px] border-[#4A3525] bg-[#FFFDF5] p-6 text-center shadow-xl">
        <h2
          id="pause-title"
          className="font-display text-3xl font-extrabold text-[#3B2A1E]"
        >
          Game Paused
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#7A5F47]">
          Pip is taking a little meadow breather.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[48px] w-full whitespace-nowrap rounded-2xl border-2 border-[#4A3525] bg-[#4D9B45] px-6 py-2.5 font-display text-xl font-extrabold text-[#FFFDF5] shadow-[0_4px_0_#4A3525] transition-transform duration-150 hover:bg-[#438A3C] active:translate-y-1 active:shadow-[0_1px_0_#4A3525]"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-[#C8B38E] bg-[#F7EFE0] px-5 py-2.5 text-base font-bold text-[#4A3525] transition-colors duration-150 hover:bg-[#EFE2C8]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onToggleMute}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#D8C5A2] bg-white px-3 py-2 text-sm font-bold text-[#4A3525] transition-colors duration-150 hover:bg-[#FAF4E8]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{muted ? 'Sound Off' : 'Sound On'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="min-h-[44px] whitespace-nowrap rounded-xl border-2 border-[#D8C5A2] bg-white px-3 py-2 text-sm font-bold text-[#4A3525] transition-colors duration-150 hover:bg-[#FAF4E8]"
            >
              Title Screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  summary: HudSnapshot;
  isNewBest: boolean;
  onPlayAgain: () => void;
  onBackToTitle: () => void;
}

export function GameOverModal({
  summary,
  isNewBest,
  onPlayAgain,
  onBackToTitle,
}: GameOverModalProps) {
  // Always award at least 1 encouraging golden star for kids!
  const earnedStars = summary.score >= 420 ? 3 : summary.score >= 160 ? 2 : 1;
  const heading =
    earnedStars === 3
      ? 'Super Harvest!'
      : earnedStars === 2
      ? 'Great Catching!'
      : 'Nice Picnic!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
      className="absolute inset-0 z-20 flex items-center justify-center bg-[#2E2016]/45 p-4"
    >
      <div className="w-full max-w-md rounded-3xl border-[3px] border-[#4A3525] bg-[#FFFDF5] p-6 text-center shadow-xl sm:p-7">
        {/* Earned Golden Stars */}
        <div className="flex items-center justify-center gap-2" aria-label={`${earnedStars} of 3 stars earned`}>
          {[1, 2, 3].map((n) => (
            <StarSvg
              key={n}
              filled={n <= earnedStars}
              className={n === 2 ? 'h-12 w-12 -translate-y-1.5' : 'h-10 w-10'}
            />
          ))}
        </div>

        <h2
          id="gameover-title"
          className="mt-2 font-display text-3xl font-extrabold text-[#3B2A1E] sm:text-4xl"
        >
          {heading}
        </h2>

        <p className="mt-1 text-sm font-semibold text-[#7A5F47]">
          {isNewBest && summary.score > 0
            ? `New Best Score · Reached ${summary.levelName}`
            : `Reached ${summary.levelName} · Best ${summary.bestScore.toLocaleString()}`}
        </p>

        {/* Big clear score readout */}
        <div className="mt-5 border-y border-[#E5D7BC] py-4">
          <div className="text-xs font-bold text-[#8A6D51]">Picnic Score</div>
          <div className="mt-0.5 font-display text-5xl font-extrabold text-[#3B2A1E] tabular-nums">
            {summary.score.toLocaleString()}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-xl font-extrabold text-[#E63946] tabular-nums">
                {summary.berriesCaught}
              </div>
              <div className="text-xs font-semibold text-[#7A5F47]">Berries</div>
            </div>
            <div>
              <div className="text-xl font-extrabold text-[#D97706] tabular-nums">
                {summary.starsCaught}
              </div>
              <div className="text-xs font-semibold text-[#7A5F47]">Stars</div>
            </div>
            <div>
              <div className="text-xl font-extrabold text-[#15803D] tabular-nums">
                {summary.hopsOver}
              </div>
              <div className="text-xs font-semibold text-[#7A5F47]">Nice Hops</div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="min-h-[52px] w-full whitespace-nowrap rounded-2xl border-2 border-[#4A3525] bg-[#E63946] px-6 py-3 font-display text-2xl font-extrabold text-[#FFFDF5] shadow-[0_4px_0_#4A3525] transition-transform duration-150 hover:bg-[#D62839] active:translate-y-1 active:shadow-[0_1px_0_#4A3525]"
          >
            Play Again
          </button>

          <button
            type="button"
            onClick={onBackToTitle}
            className="min-h-[44px] w-full whitespace-nowrap rounded-2xl border-2 border-[#D8C5A2] bg-white px-5 py-2 text-sm font-bold text-[#4A3525] transition-colors duration-150 hover:bg-[#FAF4E8]"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
}
