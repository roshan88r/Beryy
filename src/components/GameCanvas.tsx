import React, { memo, useEffect, useRef } from 'react';
import { MeadowEngine } from '../game/MeadowEngine';
import { GameState, HudSnapshot } from '../game/types';

interface GameCanvasProps {
  engineRef: React.MutableRefObject<MeadowEngine | null>;
  gameStateRef: React.MutableRefObject<GameState>;
  onHudChange: (snapshot: HudSnapshot) => void;
  onGameOver: (finalSnapshot: HudSnapshot) => void;
  onRequestPauseToggle: () => void;
  onRequestStartFromTitle: () => void;
}

export const GameCanvas = memo(function GameCanvas({
  engineRef,
  gameStateRef,
  onHudChange,
  onGameOver,
  onRequestPauseToggle,
  onRequestStartFromTitle,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const callbacksRef = useRef({
    onHudChange,
    onGameOver,
    onRequestPauseToggle,
    onRequestStartFromTitle,
  });
  callbacksRef.current = {
    onHudChange,
    onGameOver,
    onRequestPauseToggle,
    onRequestStartFromTitle,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new MeadowEngine(canvas, {
      onHudChange: (snap) => callbacksRef.current.onHudChange(snap),
      onGameOver: (snap) => callbacksRef.current.onGameOver(snap),
    });
    engineRef.current = engine;
    engine.startLoop();

    const handleResize = () => {
      engine.resize(window.innerWidth, window.innerHeight);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const state = gameStateRef.current;

      if (state === 'TITLE_MENU') {
        if (e.code === 'Enter' || e.code === 'Space') {
          // Only trigger if focus isn't already on a difficulty button handling Space/Enter
          const activeTag = document.activeElement?.tagName;
          if (activeTag !== 'BUTTON') {
            e.preventDefault();
            callbacksRef.current.onRequestStartFromTitle();
          }
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (state === 'PLAYING' || state === 'PAUSED') {
          e.preventDefault();
          callbacksRef.current.onRequestPauseToggle();
        }
        return;
      }

      if (state !== 'PLAYING') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        engine.setKeyHeld('left', true);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        engine.setKeyHeld('right', true);
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) {
          engine.triggerJump();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        engine.setKeyHeld('left', false);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        engine.setKeyHeld('right', false);
      }
    };

    const handleBlurOrHide = () => {
      engine.clearInputs();
      if (gameStateRef.current === 'PLAYING') {
        callbacksRef.current.onRequestPauseToggle();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        handleBlurOrHide();
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlurOrHide);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlurOrHide);
      document.removeEventListener('visibilitychange', handleVisibility);
      engine.destroy();
      engineRef.current = null;
    };
  }, [engineRef, gameStateRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING') return;
    const engine = engineRef.current;
    if (!engine) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    engine.setPointerTarget(e.clientX, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameStateRef.current !== 'PLAYING') return;
    const engine = engineRef.current;
    if (!engine) return;

    if (e.buttons > 0 || e.pointerType === 'touch') {
      engine.setPointerTarget(e.clientX, true);
      // Upward flick/swipe triggers a joyful hop on touch or mouse drag!
      const start = pointerDownPosRef.current;
      if (start && start.y - e.clientY > 42) {
        engine.triggerJump();
        pointerDownPosRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;

    const start = pointerDownPosRef.current;
    pointerDownPosRef.current = null;

    // Quick tap in upper 62% of screen also triggers a friendly hop
    if (
      gameStateRef.current === 'PLAYING' &&
      start &&
      performance.now() - start.time < 220 &&
      Math.hypot(e.clientX - start.x, e.clientY - start.y) < 18 &&
      e.clientY < window.innerHeight * 0.62
    ) {
      engine.triggerJump();
    }

    engine.setPointerTarget(null, false);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="block h-full w-full cursor-pointer touch-none"
      aria-label="Pip's Berry Hop interactive meadow playfield"
    />
  );
});
