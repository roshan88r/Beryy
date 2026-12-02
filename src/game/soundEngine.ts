// Procedural Web Audio xylophone & woodland sound synthesizer for Pip's Berry Hop

const PENTATONIC_HZ = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
  1174.66,// D6
  1318.51,// E6
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = window.localStorage.getItem('pips_berry_hop_muted');
      if (saved === 'true') {
        this.muted = true;
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      window.localStorage.setItem('pips_berry_hop_muted', String(mute));
    } catch {
      // Ignore storage errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playButtonClick();
    }
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay: number = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playButtonClick(): void {
    this.playTone(540, 0.08, 'sine', 0.14, 0, 680);
  }

  public playHop(): void {
    this.playTone(230, 0.14, 'sine', 0.15, 0, 480);
    this.playTone(345, 0.1, 'triangle', 0.07, 0.02, 560);
  }

  public playCatch(combo: number): void {
    const idx = Math.min(Math.max(0, combo - 1), PENTATONIC_HZ.length - 1);
    const freq = PENTATONIC_HZ[idx];
    // Warm marimba fundamental + soft bell overtone
    this.playTone(freq, 0.22, 'sine', 0.2);
    this.playTone(freq * 2, 0.11, 'triangle', 0.06);
  }

  public playAirCatch(combo: number): void {
    const idx = Math.min(Math.max(0, combo - 1), PENTATONIC_HZ.length - 1);
    const freq = PENTATONIC_HZ[idx];
    this.playTone(freq, 0.2, 'sine', 0.18);
    this.playTone(freq * 1.25, 0.24, 'sine', 0.16, 0.06);
    this.playTone(freq * 2, 0.14, 'triangle', 0.08, 0.09);
  }

  public playStar(): void {
    const notes = [659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'sine', 0.15, i * 0.055);
      this.playTone(n * 2, 0.14, 'triangle', 0.05, i * 0.055);
    });
  }

  public playHeart(): void {
    this.playTone(523.25, 0.28, 'sine', 0.16, 0);
    this.playTone(659.25, 0.3, 'sine', 0.16, 0.09);
    this.playTone(783.99, 0.36, 'sine', 0.15, 0.18);
  }

  public playNiceHop(): void {
    this.playTone(659.25, 0.14, 'sine', 0.15, 0, 740);
    this.playTone(987.77, 0.2, 'sine', 0.16, 0.07);
  }

  public playBonk(): void {
    // Gentle, silly cartoon wobble — never harsh or scary
    this.playTone(210, 0.18, 'triangle', 0.2, 0, 105);
    this.playTone(150, 0.22, 'sine', 0.14, 0.06, 85);
  }

  public playFeverStart(): void {
    const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    arpeggio.forEach((n, i) => {
      this.playTone(n, 0.26, 'sine', 0.16, i * 0.06);
      this.playTone(n * 1.5, 0.15, 'triangle', 0.05, i * 0.06 + 0.02);
    });
  }

  public playLevelUp(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, i) => {
      this.playTone(n, 0.3, 'triangle', 0.15, i * 0.09);
    });
  }

  public playGameOver(): void {
    // Warm, cozy sunset ending chord
    const notes = [659.25, 587.33, 523.25, 392.0];
    notes.forEach((n, i) => {
      this.playTone(n, 0.38, 'sine', 0.13, i * 0.12);
    });
  }
}

export const soundEngine = new SoundEngine();
