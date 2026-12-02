import {
  drawAmbientCritters,
  drawFallingItem,
  drawFloatingPopups,
  drawForegroundGrass,
  drawGroundRoller,
  drawMeadowBackground,
  drawParticles,
  drawPip,
} from './drawArt';
import { soundEngine } from './soundEngine';
import {
  Butterfly,
  DAY_BACKDROP_SRC,
  DIFFICULTIES,
  DifficultyId,
  FallingItem,
  FallingItemType,
  Firefly,
  FloatingPopup,
  GameState,
  GroundRoller,
  HudSnapshot,
  MEADOW_LEVELS,
  Particle,
  ParticleShape,
  PipState,
  SUNSET_BACKDROP_SRC,
} from './types';

const GRAVITY = 1520;
const JUMP_VELOCITY = -675;
const COYOTE_TIME = 0.11;
const JUMP_BUFFER_TIME = 0.13;
const FEVER_GOAL = 10;
const FEVER_DURATION = 5.5;
const BEST_SCORE_KEY = 'pips_berry_hop_best_score';

interface EngineCallbacks {
  onHudChange: (snapshot: HudSnapshot) => void;
  onGameOver: (finalSnapshot: HudSnapshot) => void;
}

export class MeadowEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp: number = 0;
  private elapsed: number = 0;

  private width: number = 960;
  private height: number = 600;
  private groundY: number = 528;

  private state: GameState = 'TITLE_MENU';
  private difficulty: DifficultyId = 'meadow';

  // Loaded hand-painted backdrops
  private dayImg: HTMLImageElement;
  private sunsetImg: HTMLImageElement;
  private sunsetBlend: number = 0;
  private targetSunsetBlend: number = 0;

  // Player & simulation stats
  private pip: PipState;
  private score: number = 0;
  private bestScore: number = 0;
  private hearts: number = 4;
  private maxHearts: number = 4;
  private combo: number = 0;
  private bestCombo: number = 0;
  private berriesCaught: number = 0;
  private starsCaught: number = 0;
  private hopsOver: number = 0;
  private level: number = 1;
  private levelName: string = MEADOW_LEVELS[0].name;
  private feverProgress: number = 0;
  private feverActive: boolean = false;
  private feverTimer: number = 0;

  // Timers & camera feel
  private spawnTimer: number = 0.5;
  private rollerTimer: number = 6.5;
  private hitstopTimer: number = 0;
  private shakeTime: number = 0;
  private shakeIntensity: number = 0;
  private nextEntityId: number = 1;
  private titleDemoTargetX: number = 480;
  private titleDemoHopTimer: number = 2.4;

  // Entities & pre-allocated pools
  private items: FallingItem[] = [];
  private rollers: GroundRoller[] = [];
  private particles: Particle[] = [];
  private popups: FloatingPopup[] = [];
  private butterflies: Butterfly[] = [];
  private fireflies: Firefly[] = [];

  // Input state (continuous held vs edge-triggered actions)
  private heldLeft: boolean = false;
  private heldRight: boolean = false;
  private pointerActive: boolean = false;
  private pointerTargetX: number | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.callbacks = callbacks;

    this.bestScore = this.loadBestScore();

    this.dayImg = new Image();
    this.dayImg.src = DAY_BACKDROP_SRC;
    this.sunsetImg = new Image();
    this.sunsetImg.src = SUNSET_BACKDROP_SRC;

    this.pip = this.createInitialPip();
    this.initPools();
    this.resize(window.innerWidth, window.innerHeight);
    this.initAmbient();
    this.emitHud();
  }

  private loadBestScore(): number {
    try {
      const raw = window.localStorage.getItem(BEST_SCORE_KEY);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private saveBestScore(value: number): void {
    try {
      window.localStorage.setItem(BEST_SCORE_KEY, String(value));
    } catch {
      // Ignore restricted storage
    }
  }

  private createInitialPip(): PipState {
    return {
      x: this.width * 0.5,
      y: this.groundY,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      scaleX: 1,
      scaleY: 1,
      earLag: 0,
      runCycle: 0,
      blinkTimer: 2.2,
      isBlinking: false,
      expression: 'happy',
      expressionTimer: 0,
      invulnTimer: 0,
      basketFillCount: 0,
    };
  }

  private initPools(): void {
    this.particles = Array.from({ length: 160 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      color: '#FBBF24',
      alpha: 1,
      life: 0,
      maxLife: 1,
      gravity: 200,
      rotation: 0,
      rotSpeed: 0,
      shape: 'circle' as ParticleShape,
    }));

    this.popups = Array.from({ length: 24 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: -55,
      text: '',
      color: '#D97706',
      scale: 1,
      life: 0,
      maxLife: 1,
    }));
  }

  private initAmbient(): void {
    const butterflyColors = ['#FDE68A', '#FBCFE8', '#BAE6FD', '#FED7AA'];
    this.butterflies = Array.from({ length: 4 }, (_, i) => ({
      x: (this.width / 5) * (i + 1),
      y: this.height * (0.28 + (i % 2) * 0.18),
      vx: (i % 2 === 0 ? 1 : -1) * (32 + i * 7),
      vy: 12,
      wingPhase: i * 1.5,
      color: butterflyColors[i % butterflyColors.length],
      size: 9 + (i % 2) * 2,
    }));

    this.fireflies = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * this.width,
      y: this.height * (0.35 + Math.random() * 0.48),
      phase: i * 0.9,
      speed: 14 + Math.random() * 18,
      radius: 2.5 + Math.random() * 2,
    }));
  }

  public resize(w: number, h: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, w);
    this.height = Math.max(320, h);
    this.groundY = Math.round(this.height - Math.max(58, Math.min(86, this.height * 0.115)));

    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (this.pip) {
      this.pip.x = Math.min(this.width - 54, Math.max(54, this.pip.x));
      if (this.pip.onGround) {
        this.pip.y = this.groundY;
      }
    }
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setDifficulty(diff: DifficultyId): void {
    this.difficulty = diff;
    const cfg = DIFFICULTIES[diff];
    this.maxHearts = cfg.maxHearts;
    this.hearts = cfg.maxHearts;
    this.emitHud();
  }

  public setState(next: GameState): void {
    this.state = next;
    if (next !== 'PLAYING') {
      this.clearInputs();
    }
  }

  public startNewGame(diff: DifficultyId): void {
    soundEngine.unlock();
    soundEngine.playButtonClick();

    this.difficulty = diff;
    const cfg = DIFFICULTIES[diff];
    this.state = 'PLAYING';
    this.score = 0;
    this.maxHearts = cfg.maxHearts;
    this.hearts = cfg.maxHearts;
    this.combo = 0;
    this.bestCombo = 0;
    this.berriesCaught = 0;
    this.starsCaught = 0;
    this.hopsOver = 0;
    this.level = 1;
    this.levelName = MEADOW_LEVELS[0].name;
    this.targetSunsetBlend = 0;
    this.sunsetBlend = 0;
    this.feverProgress = 0;
    this.feverActive = false;
    this.feverTimer = 0;

    this.items = [];
    this.rollers = [];
    this.hitstopTimer = 0;
    this.shakeTime = 0;
    this.spawnTimer = 0.45;
    this.rollerTimer = cfg.rollerInterval * 0.85;

    for (const p of this.particles) p.active = false;
    for (const pop of this.popups) pop.active = false;

    this.pip = this.createInitialPip();
    this.pip.x = this.width * 0.5;
    this.pip.y = this.groundY;
    this.clearInputs();

    // Cheerful opening burst
    this.spawnBurst(this.pip.x, this.pip.y - 45, ['#FDE047', '#F472B6', '#86EFAC'], 14, 'star');
    this.emitHud();
  }

  public clearInputs(): void {
    this.heldLeft = false;
    this.heldRight = false;
    this.pointerActive = false;
    this.pointerTargetX = null;
  }

  public setKeyHeld(dir: 'left' | 'right', held: boolean): void {
    if (dir === 'left') this.heldLeft = held;
    else this.heldRight = held;
    if (held) {
      this.pointerTargetX = null;
    }
  }

  public triggerJump(): void {
    if (this.state !== 'PLAYING') return;
    soundEngine.unlock();
    this.pip.jumpBufferTimer = JUMP_BUFFER_TIME;
  }

  public setPointerTarget(clientX: number | null, active: boolean): void {
    this.pointerActive = active;
    if (clientX === null) {
      if (!active) this.pointerTargetX = null;
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    this.pointerTargetX = clientX - rect.left;
  }

  private emitHud(): void {
    this.callbacks.onHudChange({
      score: this.score,
      bestScore: this.bestScore,
      hearts: this.hearts,
      maxHearts: this.maxHearts,
      combo: this.combo,
      bestCombo: this.bestCombo,
      berriesCaught: this.berriesCaught,
      starsCaught: this.starsCaught,
      hopsOver: this.hopsOver,
      level: this.level,
      levelName: this.levelName,
      feverProgress: this.feverProgress,
      feverActive: this.feverActive,
      feverTimeRatio: this.feverActive ? Math.max(0, this.feverTimer / FEVER_DURATION) : 0,
      difficulty: this.difficulty,
    });
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife: number,
    gravity: number,
    shape: ParticleShape
  ): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.size = size;
        p.color = color;
        p.alpha = 1;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.gravity = gravity;
        p.rotation = Math.random() * Math.PI * 2;
        p.rotSpeed = (Math.random() - 0.5) * 7;
        p.shape = shape;
        return;
      }
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    colors: string[],
    count: number,
    shape: ParticleShape = 'circle'
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 90 + Math.random() * 190;
      this.spawnParticle(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 75,
        4.5 + Math.random() * 4.5,
        colors[i % colors.length],
        0.5 + Math.random() * 0.35,
        380,
        shape
      );
    }
  }

  private spawnPopup(
    x: number,
    y: number,
    text: string,
    color: string,
    scale: number = 1
  ): void {
    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i];
      if (!pop.active) {
        pop.active = true;
        pop.x = Math.min(this.width - 70, Math.max(70, x));
        pop.y = y;
        pop.vy = -62;
        pop.text = text;
        pop.color = color;
        pop.scale = scale;
        pop.life = 0.95;
        pop.maxLife = 0.95;
        return;
      }
    }
  }

  private triggerShake(intensity: number, duration: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  private update(dt: number): void {
    this.elapsed += dt;

    // Ambient butterflies & fireflies always animate gently except when paused
    if (this.state !== 'PAUSED') {
      this.updateAmbient(dt);
    }

    if (this.state === 'TITLE_MENU') {
      this.sunsetBlend += (0 - this.sunsetBlend) * Math.min(1, dt * 2);
      this.updateTitleDemo(dt);
      this.updateParticlesAndPopups(dt);
      return;
    }

    if (this.state === 'PAUSED' || this.state === 'GAME_OVER') {
      return;
    }

    // Brief hitstop on pinecone impact for crisp arcade feel
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }
      return;
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }

    // Smoothly crossfade sky toward current meadow chapter
    this.sunsetBlend += (this.targetSunsetBlend - this.sunsetBlend) * Math.min(1, dt * 1.1);

    let hudDirty = false;

    // Sunny Party (Fever) countdown
    if (this.feverActive) {
      this.feverTimer -= dt;
      hudDirty = true;
      if (Math.random() < dt * 14) {
        this.spawnParticle(
          Math.random() * this.width,
          20,
          (Math.random() - 0.5) * 40,
          60 + Math.random() * 60,
          5,
          ['#FDE047', '#F472B6', '#60A5FA', '#4ADE80'][Math.floor(Math.random() * 4)],
          1.4,
          40,
          'star'
        );
      }
      if (this.feverTimer <= 0) {
        this.feverActive = false;
        this.feverTimer = 0;
        this.feverProgress = 0;
      }
    }

    this.updatePip(dt);
    this.updateSpawners(dt);
    if (this.updateFallingItems(dt)) hudDirty = true;
    if (this.updateRollers(dt)) hudDirty = true;
    this.updateParticlesAndPopups(dt);

    if (hudDirty) {
      this.emitHud();
    }
  }

  private updateAmbient(dt: number): void {
    for (const b of this.butterflies) {
      b.x += b.vx * dt;
      b.y += Math.sin(this.elapsed * 2.4 + b.wingPhase) * 24 * dt;
      if (b.x > this.width + 40) b.x = -30;
      if (b.x < -40) b.x = this.width + 30;
    }

    for (const f of this.fireflies) {
      f.x += Math.sin(this.elapsed * 0.9 + f.phase) * f.speed * dt;
      f.y += Math.cos(this.elapsed * 1.1 + f.phase) * f.speed * 0.6 * dt;
    }
  }

  private updateTitleDemo(dt: number): void {
    // Pip cheerfully trots around the sunny meadow on the Title Screen!
    const dist = this.titleDemoTargetX - this.pip.x;
    if (Math.abs(dist) < 28) {
      const margin = Math.min(180, this.width * 0.2);
      this.titleDemoTargetX = margin + Math.random() * (this.width - margin * 2);
    }

    const desiredVx = Math.sign(dist) * 165;
    this.pip.vx += (desiredVx - this.pip.vx) * Math.min(1, dt * 6);
    this.pip.x += this.pip.vx * dt;
    if (Math.abs(this.pip.vx) > 20) {
      this.pip.facing = this.pip.vx >= 0 ? 1 : -1;
    }

    this.titleDemoHopTimer -= dt;
    if (this.titleDemoHopTimer <= 0 && this.pip.onGround) {
      this.pip.vy = JUMP_VELOCITY * 0.72;
      this.pip.onGround = false;
      this.pip.scaleX = 0.82;
      this.pip.scaleY = 1.2;
      this.titleDemoHopTimer = 2.6 + Math.random() * 2.4;
    }

    this.applyPipVerticalPhysics(dt);
    this.updatePipVisuals(dt);
  }

  private updatePip(dt: number): void {
    const cfg = DIFFICULTIES[this.difficulty];
    const maxSpeed = cfg.playerSpeed * (this.feverActive ? 1.12 : 1);

    let desiredVx = 0;
    const keyDir = (this.heldRight ? 1 : 0) - (this.heldLeft ? 1 : 0);

    if (keyDir !== 0) {
      desiredVx = keyDir * maxSpeed;
    } else if (this.pointerTargetX !== null) {
      const delta = this.pointerTargetX - this.pip.x;
      if (Math.abs(delta) > 8) {
        const speedFactor = Math.min(1, Math.abs(delta) / 56);
        desiredVx = Math.sign(delta) * maxSpeed * 1.15 * speedFactor;
      } else if (!this.pointerActive) {
        this.pointerTargetX = null;
      }
    }

    const accel = this.pip.onGround ? 18 : 13;
    this.pip.vx += (desiredVx - this.pip.vx) * Math.min(1, dt * accel);
    this.pip.x += this.pip.vx * dt;

    const pad = 48;
    if (this.pip.x < pad) {
      this.pip.x = pad;
      this.pip.vx = 0;
    } else if (this.pip.x > this.width - pad) {
      this.pip.x = this.width - pad;
      this.pip.vx = 0;
    }

    if (Math.abs(this.pip.vx) > 24) {
      this.pip.facing = this.pip.vx >= 0 ? 1 : -1;
    }

    // Coyote time & jump buffering for super-forgiving kid-friendly hops!
    if (this.pip.onGround) {
      this.pip.coyoteTimer = COYOTE_TIME;
    } else {
      this.pip.coyoteTimer = Math.max(0, this.pip.coyoteTimer - dt);
    }

    if (this.pip.jumpBufferTimer > 0) {
      this.pip.jumpBufferTimer = Math.max(0, this.pip.jumpBufferTimer - dt);
      if (this.pip.coyoteTimer > 0) {
        this.pip.vy = JUMP_VELOCITY;
        this.pip.onGround = false;
        this.pip.coyoteTimer = 0;
        this.pip.jumpBufferTimer = 0;
        this.pip.scaleX = 0.78;
        this.pip.scaleY = 1.26;
        soundEngine.playHop();
        this.spawnBurst(this.pip.x, this.groundY, ['#86EFAC', '#FEF08A', '#FFFDF5'], 6, 'leaf');
      }
    }

    this.applyPipVerticalPhysics(dt);
    this.updatePipVisuals(dt);
  }

  private applyPipVerticalPhysics(dt: number): void {
    const wasInAir = !this.pip.onGround;
    this.pip.vy += GRAVITY * dt;
    this.pip.y += this.pip.vy * dt;

    if (this.pip.y >= this.groundY) {
      this.pip.y = this.groundY;
      this.pip.vy = 0;
      this.pip.onGround = true;
      if (wasInAir) {
        // Bouncy squash on landing!
        this.pip.scaleX = 1.24;
        this.pip.scaleY = 0.78;
      }
    }
  }

  private updatePipVisuals(dt: number): void {
    // Spring squash-and-stretch back to (1, 1)
    this.pip.scaleX += (1 - this.pip.scaleX) * Math.min(1, dt * 13);
    this.pip.scaleY += (1 - this.pip.scaleY) * Math.min(1, dt * 13);

    // Floppy ear spring lag based on velocity
    const targetLag = Math.max(-12, Math.min(12, -this.pip.vx * 0.02 + this.pip.vy * 0.012));
    this.pip.earLag += (targetLag - this.pip.earLag) * Math.min(1, dt * 10);

    // Run foot cycle
    this.pip.runCycle += Math.abs(this.pip.vx) * dt * 0.055;

    // Blinking
    this.pip.blinkTimer -= dt;
    if (this.pip.blinkTimer <= 0) {
      this.pip.isBlinking = !this.pip.isBlinking;
      this.pip.blinkTimer = this.pip.isBlinking ? 0.13 : 2.1 + Math.random() * 2.4;
    }

    // Expression & invulnerability decay
    if (this.pip.expressionTimer > 0) {
      this.pip.expressionTimer -= dt;
      if (this.pip.expressionTimer <= 0) {
        this.pip.expression = 'happy';
      }
    }
    if (this.pip.invulnTimer > 0) {
      this.pip.invulnTimer = Math.max(0, this.pip.invulnTimer - dt);
    }
  }

  private updateSpawners(dt: number): void {
    const cfg = DIFFICULTIES[this.difficulty];
    const levelRamp = (this.level - 1) * 0.11;
    const baseInterval = Math.max(
      cfg.spawnIntervalMin,
      cfg.spawnIntervalBase - levelRamp
    );
    const activeInterval = this.feverActive ? baseInterval * 0.52 : baseInterval;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnFallingItem();
      this.spawnTimer = activeInterval * (0.82 + Math.random() * 0.36);
    }

    // Rolling ground pinecones introduce hopping fun from Level 1 onward (never during Sunny Party!)
    if (!this.feverActive) {
      this.rollerTimer -= dt;
      if (this.rollerTimer <= 0) {
        this.spawnGroundRoller();
        const ramp = Math.max(0.68, 1 - (this.level - 1) * 0.1);
        this.rollerTimer = cfg.rollerInterval * ramp * (0.85 + Math.random() * 0.3);
      }
    }
  }

  private spawnFallingItem(): void {
    const cfg = DIFFICULTIES[this.difficulty];
    const margin = Math.max(66, this.width * 0.08);
    const x = margin + Math.random() * (this.width - margin * 2);

    let type: FallingItemType = 'strawberry';
    const roll = Math.random();

    if (this.feverActive) {
      // During Sunny Party: zero pinecones, extra golden stars & delicious berries!
      if (roll < 0.36) type = 'star';
      else if (roll < 0.58) type = 'strawberry';
      else if (roll < 0.8) type = 'apple';
      else type = 'blueberry';
    } else {
      const pineconeProb = Math.min(0.32, cfg.pineconeChance + (this.level - 1) * 0.025);
      const heartProb = this.hearts < this.maxHearts ? 0.075 : 0;

      if (roll < heartProb) {
        type = 'heart';
      } else if (roll < heartProb + pineconeProb) {
        type = 'pinecone';
      } else if (roll < heartProb + pineconeProb + 0.12) {
        type = 'star';
      } else {
        const fruitRoll = Math.random();
        if (fruitRoll < 0.38) type = 'strawberry';
        else if (fruitRoll < 0.72) type = 'apple';
        else type = 'blueberry';
      }
    }

    const levelSpeedBoost = 1 + (this.level - 1) * 0.12;
    let baseSpeed = 195 * cfg.fallSpeedScale * levelSpeedBoost;
    let radius = 23;

    if (type === 'star') {
      baseSpeed *= 0.88;
      radius = 24;
    } else if (type === 'heart') {
      baseSpeed *= 0.65;
      radius = 22;
    } else if (type === 'pinecone') {
      baseSpeed *= 1.06;
      radius = 22;
    }

    this.items.push({
      id: this.nextEntityId++,
      type,
      x,
      y: 66,
      vx: 0,
      vy: baseSpeed,
      radius,
      rotation: (Math.random() - 0.5) * 0.3,
      rotSpeed: type === 'star' ? 1.8 : type === 'pinecone' ? 2.4 : (Math.random() - 0.5) * 1.4,
      wobblePhase: Math.random() * Math.PI * 2,
      telegraphTimer: type === 'pinecone' ? 0.62 : 0.48,
      telegraphDuration: type === 'pinecone' ? 0.62 : 0.48,
      active: true,
    });
  }

  private spawnGroundRoller(): void {
    const cfg = DIFFICULTIES[this.difficulty];
    const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
    const speed = cfg.rollerSpeed * (1 + (this.level - 1) * 0.08);

    this.rollers.push({
      id: this.nextEntityId++,
      x: dir === 1 ? -28 : this.width + 28,
      y: this.groundY - 21,
      vx: dir * speed,
      dir,
      radius: 21,
      rotation: 0,
      telegraphTimer: 0.9,
      telegraphDuration: 0.9,
      hoppedOver: false,
      active: true,
    });
  }

  private updateFallingItems(dt: number): boolean {
    let changed = false;

    // Basket catch center slightly in front of Pip
    const basketX = this.pip.x + this.pip.facing * 20;
    const basketY = this.pip.y - 36;
    const bodyX = this.pip.x;
    const bodyY = this.pip.y - 42;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (!item.active) {
        this.items.splice(i, 1);
        continue;
      }

      if (item.telegraphTimer > 0) {
        item.telegraphTimer -= dt;
        continue;
      }

      item.y += item.vy * dt;
      item.rotation += item.rotSpeed * dt;

      // Gentle playful drift for stars and floating heart blossoms
      if (item.type === 'star') {
        item.x += Math.sin(this.elapsed * 3.8 + item.wobblePhase) * 65 * dt;
      } else if (item.type === 'heart') {
        item.x += Math.sin(this.elapsed * 2.5 + item.wobblePhase) * 52 * dt;
      }

      // Check collision with Pip / basket
      if (item.type === 'pinecone') {
        // Fair, slightly tighter hitbox for pinecones so dodging feels awesome!
        const dx = item.x - bodyX;
        const dy = item.y - bodyY;
        const hitDist = item.radius + 22;
        if (dx * dx + dy * dy < hitDist * hitDist) {
          item.active = false;
          this.handlePineconeHit(item.x, item.y);
          changed = true;
          this.items.splice(i, 1);
          continue;
        }
      } else {
        // Generous, joyful catch zone covering Pip's basket & body
        const dxB = item.x - basketX;
        const dyB = item.y - basketY;
        const dxP = item.x - bodyX;
        const dyP = item.y - bodyY;
        const catchDist = item.radius + 36;
        if (dxB * dxB + dyB * dyB < catchDist * catchDist || dxP * dxP + dyP * dyP < catchDist * catchDist) {
          item.active = false;
          this.handleGoodCatch(item);
          changed = true;
          this.items.splice(i, 1);
          continue;
        }
      }

      // Ground splash
      if (item.y >= this.groundY - 4) {
        item.active = false;
        if (item.type === 'pinecone') {
          this.spawnBurst(item.x, this.groundY, ['#8B5E3C', '#A3E635'], 5, 'circle');
        } else if (item.type !== 'heart') {
          // Missed a berry — soft grass puff, resets combo gently without taking a heart!
          if (this.combo > 0 && !this.feverActive) {
            this.combo = 0;
            changed = true;
          }
          this.spawnBurst(item.x, this.groundY, ['#86EFAC', '#FDE68A'], 4, 'petal');
        }
        this.items.splice(i, 1);
      }
    }

    return changed;
  }

  private updateRollers(dt: number): boolean {
    let changed = false;

    for (let i = this.rollers.length - 1; i >= 0; i--) {
      const r = this.rollers[i];
      if (!r.active) {
        this.rollers.splice(i, 1);
        continue;
      }

      if (r.telegraphTimer > 0) {
        r.telegraphTimer -= dt;
        continue;
      }

      r.x += r.vx * dt;
      r.rotation += (r.vx / r.radius) * dt;

      const dx = r.x - this.pip.x;
      const dy = r.y - (this.pip.y - 26);

      // Clean hop-over reward!
      if (
        !r.hoppedOver &&
        Math.abs(dx) < 28 &&
        this.pip.y < this.groundY - 38 &&
        dy > 18
      ) {
        r.hoppedOver = true;
        this.hopsOver += 1;
        this.addScore(25);
        this.pip.expression = 'excited';
        this.pip.expressionTimer = 0.55;
        soundEngine.playNiceHop();
        this.spawnBurst(this.pip.x, this.pip.y - 10, ['#FDE047', '#34D399', '#FFFDF5'], 10, 'star');
        this.spawnPopup(this.pip.x, this.pip.y - 88, 'NICE HOP +25!', '#059669', 1.08);
        changed = true;
      }

      // Collision check (forgiving)
      const hitR = r.radius + 18;
      if (dx * dx + dy * dy < hitR * hitR) {
        r.active = false;
        this.handlePineconeHit(r.x, r.y);
        changed = true;
        this.rollers.splice(i, 1);
        continue;
      }

      if ((r.dir === 1 && r.x > this.width + 60) || (r.dir === -1 && r.x < -60)) {
        this.rollers.splice(i, 1);
      }
    }

    return changed;
  }

  private handleGoodCatch(item: FallingItem): void {
    const isAirCatch = !this.pip.onGround && this.pip.y < this.groundY - 26;

    // Happy squash-bounce on catch!
    this.pip.scaleX = 1.16;
    this.pip.scaleY = 0.88;
    this.pip.expression = item.type === 'star' ? 'starry' : 'excited';
    this.pip.expressionTimer = 0.55;

    if (item.type === 'heart') {
      if (this.hearts < this.maxHearts) {
        this.hearts += 1;
        this.spawnPopup(item.x, item.y - 22, '+1 HEART!', '#DB2777', 1.12);
      } else {
        this.addScore(40);
        this.spawnPopup(item.x, item.y - 22, 'HEART BONUS +40', '#DB2777', 1.05);
      }
      soundEngine.playHeart();
      this.spawnBurst(item.x, item.y, ['#F472B6', '#FBCFE8', '#FFFDF5'], 14, 'petal');
      return;
    }

    this.combo += 1;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;

    if (item.type === 'star') {
      this.starsCaught += 1;
      const pts = isAirCatch ? 75 : 50;
      this.addScore(pts);
      soundEngine.playStar();
      this.spawnBurst(item.x, item.y, ['#FBBF24', '#FEF08A', '#F472B6', '#60A5FA'], 18, 'star');
      this.spawnPopup(
        item.x,
        item.y - 22,
        isAirCatch ? `AIR STAR +${pts}!` : `STAR +${pts}!`,
        '#D97706',
        1.16
      );
      if (!this.feverActive) {
        this.advanceFever(2);
      }
      return;
    }

    // Sweet berry catch!
    this.berriesCaught += 1;
    this.pip.basketFillCount += 1;
    const basePts = 10 + Math.min(20, Math.floor((this.combo - 1) / 3) * 5);
    const totalPts = isAirCatch ? basePts * 2 : basePts;
    this.addScore(totalPts);

    const berryColors: Record<string, string[]> = {
      strawberry: ['#E63946', '#FDA4AF', '#4ADE80'],
      blueberry: ['#3B66D4', '#93C5FD', '#FEF08A'],
      apple: ['#F59E0B', '#FDE047', '#86EFAC'],
    };

    if (isAirCatch) {
      soundEngine.playAirCatch(this.combo);
      this.spawnBurst(item.x, item.y, berryColors[item.type] || ['#FBBF24'], 12, 'star');
      this.spawnPopup(item.x, item.y - 22, `AIR CATCH +${totalPts}!`, '#EA580C', 1.1);
    } else {
      soundEngine.playCatch(this.combo);
      this.spawnBurst(item.x, item.y, berryColors[item.type] || ['#FBBF24'], 9, 'circle');
      this.spawnPopup(item.x, item.y - 18, `+${totalPts}`, '#B45309', 0.96);
    }

    if (!this.feverActive) {
      this.advanceFever(1);
    }
  }

  private advanceFever(amount: number): void {
    this.feverProgress = Math.min(FEVER_GOAL, this.feverProgress + amount);
    if (this.feverProgress >= FEVER_GOAL) {
      this.feverActive = true;
      this.feverTimer = FEVER_DURATION;
      soundEngine.playFeverStart();
      this.spawnPopup(this.width * 0.5, this.height * 0.36, 'SUNNY PARTY!', '#D97706', 1.45);
      this.spawnBurst(this.pip.x, this.pip.y - 50, ['#FDE047', '#F472B6', '#60A5FA', '#4ADE80'], 22, 'star');

      // Magically transform any falling pinecones into golden stars!
      for (const it of this.items) {
        if (it.type === 'pinecone') {
          it.type = 'star';
          this.spawnBurst(it.x, it.y, ['#FDE047', '#FFFDF5'], 8, 'star');
        }
      }
      // Clear active rolling pinecones into sparkles!
      for (const r of this.rollers) {
        this.spawnBurst(r.x, r.y, ['#FDE047', '#F472B6'], 10, 'star');
      }
      this.rollers = [];
    }
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.saveBestScore(this.bestScore);
    }

    // Check smooth Meadow Chapter progression
    for (let i = MEADOW_LEVELS.length - 1; i >= 0; i--) {
      const lvl = MEADOW_LEVELS[i];
      if (this.score >= lvl.minScore) {
        if (lvl.level > this.level) {
          this.level = lvl.level;
          this.levelName = lvl.name;
          this.targetSunsetBlend = lvl.sunsetBlend;
          soundEngine.playLevelUp();
          this.spawnPopup(this.width * 0.5, this.height * 0.28, `${lvl.name}!`, '#15803D', 1.32);
        }
        break;
      }
    }
  }

  private handlePineconeHit(hx: number, hy: number): void {
    if (this.pip.invulnTimer > 0 || this.feverActive) return;

    this.hearts = Math.max(0, this.hearts - 1);
    this.combo = 0;
    this.pip.invulnTimer = 1.45;
    this.pip.expression = 'oops';
    this.pip.expressionTimer = 0.75;
    this.pip.scaleX = 1.25;
    this.pip.scaleY = 0.75;

    // Tactile hitstop + soft decaying shake + puff particles
    this.hitstopTimer = 0.055;
    this.triggerShake(7, 0.26);
    soundEngine.playBonk();
    this.spawnBurst(hx, hy, ['#A86E2B', '#D97706', '#FFFDF5'], 12, 'circle');
    this.spawnPopup(this.pip.x, this.pip.y - 84, 'OOPS!', '#B91C1C', 1.12);

    if (this.hearts <= 0) {
      this.state = 'GAME_OVER';
      this.clearInputs();
      soundEngine.playGameOver();
      const finalSnapshot: HudSnapshot = {
        score: this.score,
        bestScore: this.bestScore,
        hearts: 0,
        maxHearts: this.maxHearts,
        combo: this.combo,
        bestCombo: this.bestCombo,
        berriesCaught: this.berriesCaught,
        starsCaught: this.starsCaught,
        hopsOver: this.hopsOver,
        level: this.level,
        levelName: this.levelName,
        feverProgress: this.feverProgress,
        feverActive: false,
        feverTimeRatio: 0,
        difficulty: this.difficulty,
      };
      this.callbacks.onHudChange(finalSnapshot);
      this.callbacks.onGameOver(finalSnapshot);
    }
  }

  private updateParticlesAndPopups(dt: number): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotSpeed * dt;
      p.alpha = p.life / p.maxLife;
    }

    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i];
      if (!pop.active) continue;
      pop.life -= dt;
      if (pop.life <= 0) {
        pop.active = false;
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.96;
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();

    // Gentle decaying camera shake on pinecone bump
    if (this.shakeTime > 0) {
      const mag = this.shakeIntensity * (this.shakeTime / 0.26);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawMeadowBackground(
      ctx,
      this.width,
      this.height,
      this.groundY,
      this.dayImg,
      this.sunsetImg,
      this.sunsetBlend,
      this.feverActive,
      this.elapsed
    );

    drawAmbientCritters(
      ctx,
      this.butterflies,
      this.fireflies,
      this.sunsetBlend,
      this.elapsed
    );

    // Falling treats & pinecones
    for (let i = 0; i < this.items.length; i++) {
      drawFallingItem(ctx, this.items[i], this.groundY, this.elapsed);
    }

    // Rolling ground pinecones
    for (let i = 0; i < this.rollers.length; i++) {
      drawGroundRoller(ctx, this.rollers[i], this.width, this.groundY, this.elapsed);
    }

    // Pip the Bunny
    drawPip(ctx, this.pip, this.groundY, this.feverActive, this.elapsed);

    // Foreground swaying grass & daisies
    drawForegroundGrass(ctx, this.width, this.height, this.elapsed);

    // Pooled particle bursts & floating score popups
    drawParticles(ctx, this.particles);
    drawFloatingPopups(ctx, this.popups);

    ctx.restore();
  }
}
