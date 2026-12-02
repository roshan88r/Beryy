export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type DifficultyId = 'sprout' | 'meadow' | 'hopper';

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  subtitle: string;
  maxHearts: number;
  fallSpeedScale: number;
  spawnIntervalBase: number;
  spawnIntervalMin: number;
  pineconeChance: number;
  rollerInterval: number;
  rollerSpeed: number;
  playerSpeed: number;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  sprout: {
    id: 'sprout',
    label: 'Little Sprout',
    subtitle: 'Gentle · 5 Hearts',
    maxHearts: 5,
    fallSpeedScale: 0.72,
    spawnIntervalBase: 1.35,
    spawnIntervalMin: 0.85,
    pineconeChance: 0.11,
    rollerInterval: 13.5,
    rollerSpeed: 165,
    playerSpeed: 560,
  },
  meadow: {
    id: 'meadow',
    label: 'Sunny Meadow',
    subtitle: 'Classic · 4 Hearts',
    maxHearts: 4,
    fallSpeedScale: 0.95,
    spawnIntervalBase: 1.08,
    spawnIntervalMin: 0.62,
    pineconeChance: 0.18,
    rollerInterval: 9.5,
    rollerSpeed: 220,
    playerSpeed: 620,
  },
  hopper: {
    id: 'hopper',
    label: 'Super Hopper',
    subtitle: 'Lively · 3 Hearts',
    maxHearts: 3,
    fallSpeedScale: 1.18,
    spawnIntervalBase: 0.88,
    spawnIntervalMin: 0.46,
    pineconeChance: 0.24,
    rollerInterval: 7.0,
    rollerSpeed: 280,
    playerSpeed: 680,
  },
};

export interface LevelInfo {
  level: number;
  name: string;
  minScore: number;
  sunsetBlend: number;
}

export const MEADOW_LEVELS: LevelInfo[] = [
  { level: 1, name: 'Morning Meadow', minScore: 0, sunsetBlend: 0 },
  { level: 2, name: 'Butterfly Breeze', minScore: 160, sunsetBlend: 0.25 },
  { level: 3, name: 'Golden Orchard', minScore: 400, sunsetBlend: 0.72 },
  { level: 4, name: 'Firefly Twilight', minScore: 720, sunsetBlend: 1.0 },
];

export interface HudSnapshot {
  score: number;
  bestScore: number;
  hearts: number;
  maxHearts: number;
  combo: number;
  bestCombo: number;
  berriesCaught: number;
  starsCaught: number;
  hopsOver: number;
  level: number;
  levelName: string;
  feverProgress: number; // 0 to 10
  feverActive: boolean;
  feverTimeRatio: number; // 0 to 1
  difficulty: DifficultyId;
}

export type FallingItemType =
  | 'strawberry'
  | 'blueberry'
  | 'apple'
  | 'star'
  | 'heart'
  | 'pinecone';

export interface FallingItem {
  id: number;
  type: FallingItemType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  rotSpeed: number;
  wobblePhase: number;
  telegraphTimer: number;
  telegraphDuration: number;
  active: boolean;
}

export interface GroundRoller {
  id: number;
  x: number;
  y: number;
  vx: number;
  dir: 1 | -1;
  radius: number;
  rotation: number;
  telegraphTimer: number;
  telegraphDuration: number;
  hoppedOver: boolean;
  active: boolean;
}

export type ParticleShape = 'circle' | 'star' | 'petal' | 'leaf' | 'ring';

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  rotSpeed: number;
  shape: ParticleShape;
}

export interface FloatingPopup {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wingPhase: number;
  color: string;
  size: number;
}

export interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
  radius: number;
}

export interface PipState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  scaleX: number;
  scaleY: number;
  earLag: number;
  runCycle: number;
  blinkTimer: number;
  isBlinking: boolean;
  expression: 'happy' | 'excited' | 'starry' | 'oops';
  expressionTimer: number;
  invulnTimer: number;
  basketFillCount: number;
}

export const DAY_BACKDROP_SRC =
  '/src/assets/images/storybook_meadow_day_1796180866873.jpg';
export const SUNSET_BACKDROP_SRC =
  '/src/assets/images/storybook_meadow_sunset_1796180868073.jpg';
