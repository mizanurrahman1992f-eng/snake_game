import { useMemo, useState } from 'react';
import { ArrowRight, Trash2, Trophy } from 'lucide-react';
import { MODE_CONFIGS, type GameMode, type HighScoreEntry } from '../types/game';
import { getLevelConfig, PRESET_LEVELS } from '../utils/levels';

interface SidebarHighScoreTrackerProps {
  scores: HighScoreEntry[];
  activeMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  startingLevel: number;
  onSelectStartingLevel: (level: number) => void;
  onViewAll: () => void;
}

export function SidebarHighScoreTracker({
  scores,
  activeMode,
  onSelectMode,
  startingLevel,
  onSelectStartingLevel,
  onViewAll,
}: SidebarHighScoreTrackerProps) {
  const topScore = scores[0]?.score ?? 0;
  const bestLevel = useMemo(
    () => scores.reduce((max, entry) => Math.max(max, entry.level ?? 1), 1),
    [scores]
  );
  const topEntries = scores.slice(0, 7);

  return (
    <aside className="flex flex-col gap-5">
      {/* Personal Best Summary */}
      <section className="rounded-xl border border-[#223027] bg-[#111814] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-pixel text-sm text-[#E6F0EA]">High Score Tracker</h2>
          <Trophy className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 border-y border-[#1E2A22] py-3">
          <div>
            <div className="text-xs text-[#8DA195]">Record</div>
            <div className="font-mono text-lg font-bold tabular-nums text-[#4ADE80]">
              {topScore}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8DA195]">Top Lvl</div>
            <div className="font-mono text-lg font-bold tabular-nums text-[#FBBF24]">
              {scores.length > 0 ? bestLevel : 1}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#8DA195]">Runs</div>
            <div className="font-mono text-lg font-bold tabular-nums text-[#E6F0EA]">
              {scores.length}
            </div>
          </div>
        </div>

        {/* Top Ranks Table */}
        <div className="mt-4">
          {topEntries.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#8DA195]">
              No scores recorded yet. Start a run to claim #1.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#1E2A22] text-xs text-[#73877B]">
                    <th className="pb-2 font-medium">Rank</th>
                    <th className="pb-2 font-medium">Player</th>
                    <th className="pb-2 font-medium">Lvl</th>
                    <th className="pb-2 font-medium">Mode</th>
                    <th className="pb-2 text-right font-medium">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A241E]">
                  {topEntries.map((entry, idx) => {
                    const isFirst = idx === 0;
                    return (
                      <tr key={entry.id} className="text-[#D4E2D9]">
                        <td
                          className={`py-2.5 font-mono text-xs tabular-nums ${
                            isFirst ? 'font-bold text-[#FBBF24]' : 'text-[#8DA195]'
                          }`}
                        >
                          #{idx + 1}
                        </td>
                        <td className="py-2.5 font-pixel text-xs tracking-wider text-[#E6F0EA]">
                          {entry.initials}
                        </td>
                        <td className="py-2.5 font-mono text-xs tabular-nums text-[#FBBF24]">
                          L{entry.level ?? 1}
                        </td>
                        <td className="py-2.5 text-xs text-[#8DA195]">
                          {MODE_CONFIGS[entry.mode]?.label ?? entry.mode}
                        </td>
                        <td
                          className={`py-2.5 text-right font-mono text-sm font-semibold tabular-nums ${
                            isFirst ? 'text-[#4ADE80]' : 'text-[#E6F0EA]'
                          }`}
                        >
                          {entry.score}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-[#28382E] bg-[#16201A] px-4 py-2 text-xs font-medium text-[#E6F0EA] transition-colors hover:border-[#3A5042] hover:bg-[#1C2821] cursor-pointer"
        >
          <span>Full Leaderboard</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Quick Mode & Level Selector */}
      <section className="rounded-xl border border-[#223027] bg-[#111814] p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-[#E6F0EA]">Starting Level</h3>
          <div className="mt-2.5 grid grid-cols-5 gap-1.5 rounded-lg border border-[#1E2A22] bg-[#0B100D] p-1">
            {PRESET_LEVELS.map((lvl) => {
              const selected = startingLevel === lvl.level;
              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => onSelectStartingLevel(lvl.level)}
                  className={`rounded-md py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-[#FBBF24] text-[#06120B] font-bold'
                      : 'text-[#8DA195] hover:text-[#E6F0EA]'
                  }`}
                >
                  L{lvl.level}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#8DA195]">
            <strong className="text-[#D4E2D9]">{getLevelConfig(startingLevel).name}:</strong>{' '}
            {getLevelConfig(startingLevel).description}
          </p>
        </div>

        <div className="border-t border-[#1E2A22] pt-4">
          <h3 className="text-sm font-semibold text-[#E6F0EA]">Game Mode</h3>
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-lg border border-[#1E2A22] bg-[#0B100D] p-1">
            {(Object.keys(MODE_CONFIGS) as GameMode[]).map((modeKey) => {
              const cfg = MODE_CONFIGS[modeKey];
              const selected = activeMode === modeKey;
              return (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => onSelectMode(modeKey)}
                  className={`rounded-md px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-[#22C55E] text-[#06120B] font-semibold'
                      : 'text-[#8DA195] hover:text-[#E6F0EA]'
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#8DA195]">
            {MODE_CONFIGS[activeMode].summary}
          </p>
        </div>
      </section>
    </aside>
  );
}

interface FullHighScoresViewProps {
  scores: HighScoreEntry[];
  onClearScores: () => void;
  onPlayNow: () => void;
}

export function FullHighScoresView({
  scores,
  onClearScores,
  onPlayNow,
}: FullHighScoresViewProps) {
  const [filter, setFilter] = useState<'all' | GameMode>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'all') return scores;
    return scores.filter((s) => s.mode === filter);
  }, [scores, filter]);

  const stats = useMemo(() => {
    if (filtered.length === 0) {
      return { best: 0, maxLevel: 1, avg: 0, total: 0 };
    }
    const best = filtered.reduce((m, e) => Math.max(m, e.score), 0);
    const maxLevel = filtered.reduce((m, e) => Math.max(m, e.level ?? 1), 1);
    const sum = filtered.reduce((acc, e) => acc + e.score, 0);
    return {
      best,
      maxLevel,
      avg: Math.round(sum / filtered.length),
      total: filtered.length,
    };
  }, [filtered]);

  return (
    <div className="mx-auto max-w-[960px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-pixel text-2xl text-[#4ADE80]">High Score Leaderboard</h1>
          <p className="mt-1 text-sm text-[#8DA195]">
            Local arcade records saved automatically after every completed run.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 rounded-lg border border-[#223027] bg-[#111814] p-1">
          {(['all', 'classic', 'turbo', 'wrap'] as const).map((tab) => {
            const label = tab === 'all' ? 'All Modes' : MODE_CONFIGS[tab].label;
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#22C55E] text-[#06120B] font-semibold'
                    : 'text-[#8DA195] hover:text-[#E6F0EA]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Aggregate Stats Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#223027] bg-[#111814] p-4">
          <div className="text-xs text-[#8DA195]">Top Score</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#4ADE80]">
            {stats.best}
          </div>
        </div>
        <div className="rounded-xl border border-[#223027] bg-[#111814] p-4">
          <div className="text-xs text-[#8DA195]">Highest Level</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#FBBF24]">
            Level {stats.maxLevel}
          </div>
        </div>
        <div className="rounded-xl border border-[#223027] bg-[#111814] p-4">
          <div className="text-xs text-[#8DA195]">Average Score</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#E6F0EA]">
            {stats.avg}
          </div>
        </div>
        <div className="rounded-xl border border-[#223027] bg-[#111814] p-4">
          <div className="text-xs text-[#8DA195]">Recorded Runs</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#E6F0EA]">
            {stats.total}
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="rounded-xl border border-[#223027] bg-[#111814] p-5">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-[#8DA195]">
              No high scores recorded for this filter yet.
            </p>
            <button
              type="button"
              onClick={onPlayNow}
              className="mt-4 rounded-md bg-[#22C55E] px-5 py-2 text-xs font-semibold text-[#06120B] transition-colors hover:bg-[#4ADE80] cursor-pointer"
            >
              Play a Round
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#223027] text-xs text-[#73877B]">
                  <th className="pb-3 font-medium">Rank</th>
                  <th className="pb-3 font-medium">Initials</th>
                  <th className="pb-3 font-medium">Level</th>
                  <th className="pb-3 font-medium">Mode</th>
                  <th className="pb-3 text-right font-medium">Apples</th>
                  <th className="pb-3 text-right font-medium">Max Len</th>
                  <th className="pb-3 font-medium pl-6">Date</th>
                  <th className="pb-3 text-right font-medium">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A241E]">
                {filtered.slice(0, 20).map((entry, idx) => {
                  const isTop = idx === 0;
                  const formattedDate = new Date(entry.playedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  });
                  return (
                    <tr key={entry.id} className="hover:bg-[#151E19]">
                      <td
                        className={`py-3 font-mono text-xs tabular-nums ${
                          isTop ? 'font-bold text-[#FBBF24]' : 'text-[#8DA195]'
                        }`}
                      >
                        #{idx + 1}
                      </td>
                      <td className="py-3 font-pixel text-xs tracking-wider text-[#E6F0EA]">
                        {entry.initials}
                      </td>
                      <td className="py-3 font-mono text-xs font-semibold tabular-nums text-[#FBBF24]">
                        L{entry.level ?? 1}
                      </td>
                      <td className="py-3 text-xs text-[#A5B8AC]">
                        {MODE_CONFIGS[entry.mode]?.label ?? entry.mode}
                      </td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-[#8DA195]">
                        {entry.applesEaten}
                      </td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-[#E6F0EA]">
                        {entry.length}
                      </td>
                      <td className="py-3 pl-6 text-xs text-[#73877B]">{formattedDate}</td>
                      <td
                        className={`py-3 text-right font-mono text-sm font-bold tabular-nums ${
                          isTop ? 'text-[#4ADE80]' : 'text-[#E6F0EA]'
                        }`}
                      >
                        {entry.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {scores.length > 0 && (
          <div className="mt-5 flex items-center justify-end border-t border-[#1E2A22] pt-4">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#342323] bg-[#1A1212] px-3 py-1.5 text-xs font-medium text-[#FCA5A5] transition-colors hover:bg-[#261818] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Scores</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#FCA5A5]">Erase all saved runs?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearScores();
                    setConfirmClear(false);
                  }}
                  className="rounded-md bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#EF4444] cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md border border-[#2B3B31] bg-[#16201A] px-3 py-1.5 text-xs font-medium text-[#E6F0EA] hover:bg-[#1E2B23] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
