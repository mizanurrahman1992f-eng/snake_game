import { useCallback, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { SnakeBoard } from './components/SnakeBoard';
import {
  FullHighScoresView,
  SidebarHighScoreTracker,
} from './components/HighScorePanel';
import { ManualView } from './components/ManualView';
import { SettingsView } from './components/SettingsView';
import type { AppView, GameMode, GameSettings, HighScoreEntry } from './types/game';
import {
  clearHighScores,
  loadHighScores,
  loadSettings,
  saveHighScores,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [highScores, setHighScores] = useState<HighScoreEntry[]>(() => loadHighScores());
  const [activeView, setActiveView] = useState<AppView>('play');
  const [mode, setMode] = useState<GameMode>(() => settings.defaultMode);
  const [startingLevel, setStartingLevel] = useState<number>(1);
  const [newGameSignal, setNewGameSignal] = useState(0);

  const bestScore = useMemo(() => highScores[0]?.score ?? 0, [highScores]);

  const handleUpdateSettings = useCallback((partial: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
    if (partial.defaultMode) {
      setMode(partial.defaultMode);
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleUpdateInitials = useCallback((initials: string) => {
    setSettings((prev) => {
      const next = { ...prev, playerInitials: initials };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleGameOverSave = useCallback(
    (result: {
      score: number;
      level: number;
      length: number;
      applesEaten: number;
      mode: GameMode;
      initials: string;
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newEntry: HighScoreEntry = {
        id,
        initials: (result.initials || 'PLR').slice(0, 3).toUpperCase(),
        score: result.score,
        level: result.level,
        length: result.length,
        applesEaten: result.applesEaten,
        mode: result.mode,
        playedAt: new Date().toISOString(),
      };

      setHighScores((prev) => {
        const updated = [...prev, newEntry].sort((a, b) => b.score - a.score);
        saveHighScores(updated);
        return updated;
      });

      return id;
    },
    []
  );

  const handleUpdateSavedInitials = useCallback((entryId: string, initials: string) => {
    setHighScores((prev) => {
      const updated = prev.map((entry) =>
        entry.id === entryId
          ? { ...entry, initials: initials.slice(0, 3).toUpperCase() }
          : entry
      );
      saveHighScores(updated);
      return updated;
    });
  }, []);

  const handleClearScores = useCallback(() => {
    clearHighScores();
    setHighScores([]);
  }, []);

  const handleNewGame = useCallback(() => {
    setActiveView('play');
    setNewGameSignal((s) => s + 1);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0E0C] text-[#E6F0EA]">
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        onNewGame={handleNewGame}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Keep SnakeBoard mounted so paused games persist across tab switches */}
        <div className={activeView === 'play' ? 'block' : 'hidden'}>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">
            <SnakeBoard
              mode={mode}
              onModeChange={setMode}
              startingLevel={startingLevel}
              onStartingLevelChange={setStartingLevel}
              bestScore={bestScore}
              settings={settings}
              onToggleSound={handleToggleSound}
              onUpdateInitials={handleUpdateInitials}
              onGameOverSave={handleGameOverSave}
              onUpdateSavedInitials={handleUpdateSavedInitials}
              newGameSignal={newGameSignal}
              isActive={activeView === 'play'}
            />

            <SidebarHighScoreTracker
              scores={highScores}
              activeMode={mode}
              onSelectMode={setMode}
              startingLevel={startingLevel}
              onSelectStartingLevel={setStartingLevel}
              onViewAll={() => setActiveView('scores')}
            />
          </div>
        </div>

        {activeView === 'scores' && (
          <FullHighScoresView
            scores={highScores}
            onClearScores={handleClearScores}
            onPlayNow={() => setActiveView('play')}
          />
        )}

        {activeView === 'manual' && (
          <ManualView onPlayNow={() => setActiveView('play')} />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onPlayNow={() => setActiveView('play')}
          />
        )}
      </main>

      <footer className="border-t border-[#1B261F] py-4">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#687A6F] sm:px-6">
          <span>Retro Snake · High scores saved locally in your browser</span>
          <span>Arrows / WASD to move · Space to pause · R to restart</span>
        </div>
      </footer>
    </div>
  );
}
