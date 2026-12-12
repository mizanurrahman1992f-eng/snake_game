import type { GameSettings, HighScoreEntry } from '../types/game';

const SCORES_KEY = 'retro_snake_high_scores_v1';
const SETTINGS_KEY = 'retro_snake_settings_v1';
const MAX_STORED_SCORES = 50;

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  crtScanlines: true,
  showGrid: true,
  defaultMode: 'classic',
  playerInitials: 'PLR',
};

export function loadHighScores(): HighScoreEntry[] {
  try {
    const raw = window.localStorage.getItem(SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is HighScoreEntry =>
          item &&
          typeof item.id === 'string' &&
          typeof item.initials === 'string' &&
          typeof item.score === 'number' &&
          typeof item.length === 'number'
      )
      .map((item) => ({
        ...item,
        level: typeof item.level === 'number' && item.level >= 1 ? item.level : 1,
      }))
      .sort((a, b) => b.score - a.score);
  } catch {
    return [];
  }
}

export function saveHighScores(scores: HighScoreEntry[]): void {
  try {
    const sorted = [...scores].sort((a, b) => b.score - a.score).slice(0, MAX_STORED_SCORES);
    window.localStorage.setItem(SCORES_KEY, JSON.stringify(sorted));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearHighScores(): void {
  try {
    window.localStorage.removeItem(SCORES_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      playerInitials:
        typeof parsed?.playerInitials === 'string' && parsed.playerInitials.trim().length > 0
          ? parsed.playerInitials.trim().slice(0, 3).toUpperCase()
          : DEFAULT_SETTINGS.playerInitials,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
