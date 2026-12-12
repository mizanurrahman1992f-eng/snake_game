import { GRID_SIZE, type Point } from '../types/game';

export interface LevelConfig {
  level: number;
  name: string;
  description: string;
  applesToClear: number;
  clearBonus: number;
  speedBonusMs: number;
  obstacles: Point[];
}

function makeLine(x1: number, y1: number, x2: number, y2: number): Point[] {
  const points: Point[] = [];
  const dx = Math.sign(x2 - x1);
  const dy = Math.sign(y2 - y1);
  let x = x1;
  let y = y1;
  while (true) {
    points.push({ x, y });
    if (x === x2 && y === y2) break;
    x += dx;
    y += dy;
  }
  return points;
}

function dedupePoints(points: Point[]): Point[] {
  const seen = new Set<string>();
  const out: Point[] = [];
  for (const p of points) {
    // Keep center spawn lane (y === 10, x in 3..16) and bounds strictly clear
    if (p.x < 0 || p.x >= GRID_SIZE || p.y < 0 || p.y >= GRID_SIZE) continue;
    if (p.y === 10 && p.x >= 3 && p.x <= 16) continue;
    const key = `${p.x},${p.y}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(p);
    }
  }
  return out;
}

// Level 1: Open Arena
const LEVEL_1_OBSTACLES: Point[] = [];

// Level 2: Twin Pillars
const LEVEL_2_OBSTACLES = dedupePoints([
  ...makeLine(6, 4, 6, 8),
  ...makeLine(13, 12, 13, 16),
]);

// Level 3: Four Corner Bastions
const LEVEL_3_OBSTACLES = dedupePoints([
  ...makeLine(3, 3, 6, 3),
  ...makeLine(3, 3, 3, 6),
  ...makeLine(13, 3, 16, 3),
  ...makeLine(16, 3, 16, 6),
  ...makeLine(3, 16, 6, 16),
  ...makeLine(3, 13, 3, 16),
  ...makeLine(13, 16, 16, 16),
  ...makeLine(16, 13, 16, 16),
]);

// Level 4: Twin Gates
const LEVEL_4_OBSTACLES = dedupePoints([
  ...makeLine(4, 5, 8, 5),
  ...makeLine(11, 5, 15, 5),
  ...makeLine(4, 14, 8, 14),
  ...makeLine(11, 14, 15, 14),
  ...makeLine(9, 2, 10, 2),
  ...makeLine(9, 17, 10, 17),
]);

// Level 5: Citadel Maze
const LEVEL_5_OBSTACLES = dedupePoints([
  ...makeLine(3, 3, 7, 3),
  ...makeLine(3, 3, 3, 7),
  ...makeLine(12, 3, 16, 3),
  ...makeLine(16, 3, 16, 7),
  ...makeLine(3, 16, 7, 16),
  ...makeLine(3, 12, 3, 16),
  ...makeLine(12, 16, 16, 16),
  ...makeLine(16, 12, 16, 16),
  ...makeLine(7, 7, 12, 7),
  ...makeLine(7, 13, 12, 13),
]);

export const PRESET_LEVELS: LevelConfig[] = [
  {
    level: 1,
    name: 'Open Arena',
    description: 'Clear playfield. Eat 5 apples to unlock Level 2.',
    applesToClear: 5,
    clearBonus: 50,
    speedBonusMs: 0,
    obstacles: LEVEL_1_OBSTACLES,
  },
  {
    level: 2,
    name: 'Twin Pillars',
    description: 'Two offset brick columns enter the arena.',
    applesToClear: 7,
    clearBonus: 100,
    speedBonusMs: 8,
    obstacles: LEVEL_2_OBSTACLES,
  },
  {
    level: 3,
    name: 'Corner Bastions',
    description: 'Four fortified corner walls tighten your turns.',
    applesToClear: 9,
    clearBonus: 150,
    speedBonusMs: 16,
    obstacles: LEVEL_3_OBSTACLES,
  },
  {
    level: 4,
    name: 'Twin Gates',
    description: 'Horizontal split barriers with narrow side lanes.',
    applesToClear: 11,
    clearBonus: 200,
    speedBonusMs: 22,
    obstacles: LEVEL_4_OBSTACLES,
  },
  {
    level: 5,
    name: 'Citadel',
    description: 'Full retro fortress with inner corridors.',
    applesToClear: 13,
    clearBonus: 250,
    speedBonusMs: 28,
    obstacles: LEVEL_5_OBSTACLES,
  },
];

export function getLevelConfig(levelNumber: number): LevelConfig {
  const safeLevel = Math.max(1, Math.floor(levelNumber));
  if (safeLevel <= PRESET_LEVELS.length) {
    return PRESET_LEVELS[safeLevel - 1];
  }

  // Endless progression for Level 6+ cycling layouts 2..5 with faster tempo
  const cycleIndex = ((safeLevel - 2) % 4) + 1;
  const template = PRESET_LEVELS[cycleIndex];
  const extraTier = safeLevel - PRESET_LEVELS.length;

  return {
    level: safeLevel,
    name: `${template.name} +${extraTier}`,
    description: `High-speed stage ${safeLevel} challenge.`,
    applesToClear: 13 + extraTier * 2,
    clearBonus: 250 + extraTier * 50,
    speedBonusMs: Math.min(48, 28 + extraTier * 4),
    obstacles: template.obstacles,
  };
}
