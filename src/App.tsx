import React, { useCallback, useRef, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameHud } from './components/GameHud';
import { GameOverModal, PauseModal } from './components/GameModals';
import { OfflineIndicator } from './components/OfflineIndicator';
import { TitleOverlay } from './components/TitleOverlay';
import { MeadowEngine } from './game/MeadowEngine';
import { soundEngine } from './game/soundEngine';
import {
  DIFFICULTIES,
  DifficultyId,
  GameState,
  HudSnapshot,
  MEADOW_LEVELS,
} from './game/types';

function createInitialHud(difficulty: DifficultyId): HudSnapshot {
  const cfg = DIFFICULTIES[difficulty];
  return {
    score: 0,
    bestScore: 0,
    hearts: cfg.maxHearts,
    maxHearts: cfg.maxHearts,
    combo: 0,
    bestCombo: 0,
    berriesCaught: 0,
    starsCaught: 0,
    hopsOver: 0,
    level: 1,
    levelName: MEADOW_LEVELS[0].name,
    feverProgress: 0,
    feverActive: false,
    feverTimeRatio: 0,
    difficulty,
  };
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<DifficultyId>('meadow');
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud('meadow'));
  const [isNewBest, setIsNewBest] = useState<boolean>(false);

  const engineRef = useRef<MeadowEngine | null>(null);
  const gameStateRef = useRef<GameState>('TITLE_MENU');
  const difficultyRef = useRef<DifficultyId>('meadow');
  const runStartBestRef = useRef<number>(0);

  const updateGameState = useCallback((next: GameState) => {
    gameStateRef.current = next;
    setGameState(next);
    engineRef.current?.setState(next);
  }, []);

  const handleSelectDifficulty = useCallback((nextDiff: DifficultyId) => {
    soundEngine.unlock();
    soundEngine.playButtonClick();
    difficultyRef.current = nextDiff;
    setDifficulty(nextDiff);
    engineRef.current?.setDifficulty(nextDiff);
  }, []);

  const handleStartGame = useCallback(() => {
    runStartBestRef.current = hud.bestScore;
    setIsNewBest(false);
    gameStateRef.current = 'PLAYING';
    setGameState('PLAYING');
    engineRef.current?.startNewGame(difficultyRef.current);
  }, [hud.bestScore]);

  const handlePauseToggle = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      soundEngine.playButtonClick();
      updateGameState('PAUSED');
    } else if (gameStateRef.current === 'PAUSED') {
      soundEngine.playButtonClick();
      updateGameState('PLAYING');
    }
  }, [updateGameState]);

  const handleBackToTitle = useCallback(() => {
    soundEngine.playButtonClick();
    updateGameState('TITLE_MENU');
  }, [updateGameState]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleHopButton = useCallback(() => {
    engineRef.current?.triggerJump();
  }, []);

  const handleHudChange = useCallback((snapshot: HudSnapshot) => {
    setHud(snapshot);
  }, []);

  const handleGameOver = useCallback((finalSnapshot: HudSnapshot) => {
    setIsNewBest(finalSnapshot.score > runStartBestRef.current);
    gameStateRef.current = 'GAME_OVER';
    setGameState('GAME_OVER');
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#D5ECEB] select-none">
      {/* Isolated 60fps Canvas Layer — never re-renders on HUD state ticks */}
      <GameCanvas
        engineRef={engineRef}
        gameStateRef={gameStateRef}
        onHudChange={handleHudChange}
        onGameOver={handleGameOver}
        onRequestPauseToggle={handlePauseToggle}
        onRequestStartFromTitle={handleStartGame}
      />

      {/* Title Screen Shell */}
      {gameState === 'TITLE_MENU' && (
        <TitleOverlay
          difficulty={difficulty}
          bestScore={hud.bestScore}
          muted={muted}
          onSelectDifficulty={handleSelectDifficulty}
          onStart={handleStartGame}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Active Play HUD */}
      {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
        <GameHud
          hud={hud}
          muted={muted}
          onPause={handlePauseToggle}
          onToggleMute={handleToggleMute}
          onHopButton={handleHopButton}
        />
      )}

      {/* Pause Modal */}
      {gameState === 'PAUSED' && (
        <PauseModal
          muted={muted}
          onResume={handlePauseToggle}
          onRestart={handleStartGame}
          onBackToTitle={handleBackToTitle}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Game Over / Picnic Summary Modal */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          summary={hud}
          isNewBest={isNewBest}
          onPlayAgain={handleStartGame}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {/* Non-intrusive offline connectivity badge */}
      <OfflineIndicator />
    </main>
  );
}
