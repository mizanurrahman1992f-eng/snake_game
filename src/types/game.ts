export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'LEVEL_CLEAR' | 'GAME_OVER';

export type GameMode = 'classic' | 'turbo' | 'wrap';

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type AppView = 'play' | 'scores' | 'manual' | 'settings';

export interface Point {
  x: number;
  y: number;
}

export interface BonusFruit {
  position: Point;
  expiresAt: number;
  totalDuration: number;
  points: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface HighScoreEntry {
  id: string;
  initials: string;
  score: number;
  level: number;
  length: number;
  applesEaten: number;
  mode: GameMode;
  playedAt: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  crtScanlines: boolean;
  showGrid: boolean;
  defaultMode: GameMode;
  playerInitials: string;
}

export interface ModeConfig {
  id: GameMode;
  label: string;
  summary: string;
  baseTickMs: number;
  minTickMs: number;
  speedStepMs: number;
  wallWrap: boolean;
  applePoints: number;
}

export const MODE_CONFIGS: Record<GameMode, ModeConfig> = {
  classic: {
    id: 'classic',
    label: 'Classic',
    summary: 'Solid walls and progressive arcade speed.',
    baseTickMs: 130,
    minTickMs: 65,
    speedStepMs: 2.5,
    wallWrap: false,
    applePoints: 10,
  },
  turbo: {
    id: 'turbo',
    label: 'Turbo',
    summary: 'Fast initial tempo with 15-point apples.',
    baseTickMs: 88,
    minTickMs: 52,
    speedStepMs: 2,
    wallWrap: false,
    applePoints: 15,
  },
  wrap: {
    id: 'wrap',
    label: 'Wrap',
    summary: 'Open screen edges for continuous runs.',
    baseTickMs: 125,
    minTickMs: 72,
    speedStepMs: 2,
    wallWrap: true,
    applePoints: 10,
  },
};

export const GRID_SIZE = 20;
