import { MODE_CONFIGS } from '../types/game';
import { PRESET_LEVELS } from '../utils/levels';

interface ManualViewProps {
  onPlayNow: () => void;
}

export function ManualView({ onPlayNow }: ManualViewProps) {
  return (
    <div className="mx-auto max-w-[820px] space-y-6">
      <div>
        <h1 className="font-pixel text-2xl text-[#4ADE80]">Arcade Manual</h1>
        <p className="mt-1 text-sm text-[#8DA195]">
          Controls, stage progression, scoring rules, and game modes for Retro Snake.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-[#223027] bg-[#111814] p-5">
          <h2 className="font-pixel text-sm text-[#E6F0EA]">01. Controls</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-[#1C2720] pb-2">
              <dt className="text-[#8DA195]">Steer Snake</dt>
              <dd className="font-mono text-xs text-[#E6F0EA]">Arrow Keys / WASD</dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#1C2720] pb-2">
              <dt className="text-[#8DA195]">Pause or Resume</dt>
              <dd className="font-mono text-xs text-[#E6F0EA]">Space / P</dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#1C2720] pb-2">
              <dt className="text-[#8DA195]">Quick Restart</dt>
              <dd className="font-mono text-xs text-[#E6F0EA]">R</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#8DA195]">Touch Devices</dt>
              <dd className="font-mono text-xs text-[#E6F0EA]">On-Screen D-Pad</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-[#223027] bg-[#111814] p-5">
          <h2 className="font-pixel text-sm text-[#E6F0EA]">02. Scoring & Bonuses</h2>
          <ul className="mt-4 space-y-3 text-sm text-[#B8C7BE]">
            <li className="flex items-start justify-between gap-4 border-b border-[#1C2720] pb-2">
              <span>Pixel Apple</span>
              <span className="font-mono text-xs font-semibold text-[#4ADE80] shrink-0">+10 pts (+15 Turbo)</span>
            </li>
            <li className="flex items-start justify-between gap-4 border-b border-[#1C2720] pb-2">
              <span>Golden Bonus Gem (every 5 apples)</span>
              <span className="font-mono text-xs font-semibold text-[#FBBF24] shrink-0">+35 pts</span>
            </li>
            <li className="flex items-start justify-between gap-4">
              <span>Stage Clear Bonus</span>
              <span className="font-mono text-xs font-semibold text-[#4ADE80] shrink-0">+50 to +250+ pts</span>
            </li>
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-[#73877B]">
            Golden Bonus Gems disappear after 8.5 seconds. Watch the timer bar above the CRT monitor when one spawns.
          </p>
        </section>
      </div>

      <section className="rounded-xl border border-[#223027] bg-[#111814] p-5">
        <h2 className="font-pixel text-sm text-[#E6F0EA]">03. Level Progression (1, 2, 3...)</h2>
        <p className="mt-2 text-xs text-[#8DA195]">
          Eat the target number of apples in each stage to earn a bonus and unlock the next arena. Levels 6 and beyond continue cycling faster obstacle stages endlessly.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRESET_LEVELS.map((lvl) => (
            <div key={lvl.level} className="rounded-lg border border-[#1E2B23] bg-[#0B100D] p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-xs text-[#FBBF24]">Level {lvl.level}</span>
                <span className="font-mono text-xs text-[#4ADE80]">+{lvl.clearBonus} pts</span>
              </div>
              <div className="mt-1 text-sm font-medium text-[#E6F0EA]">{lvl.name}</div>
              <p className="mt-1 text-xs leading-relaxed text-[#8DA195]">{lvl.description}</p>
              <div className="mt-2 font-mono text-xs text-[#687A6F] tabular-nums">
                Target: {lvl.applesToClear} apples
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-[#223027] bg-[#111814] p-5">
        <h2 className="font-pixel text-sm text-[#E6F0EA]">04. Arcade Modes</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {Object.values(MODE_CONFIGS).map((cfg) => (
            <div key={cfg.id} className="rounded-lg border border-[#1E2B23] bg-[#0B100D] p-4">
              <div className="font-pixel text-sm text-[#4ADE80]">{cfg.label}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8DA195]">{cfg.summary}</p>
              <div className="mt-3 text-xs font-mono text-[#D4E2D9] tabular-nums">
                {cfg.applePoints} pts / apple · {cfg.wallWrap ? 'Open edges' : 'Solid walls'}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div>
        <button
          type="button"
          onClick={onPlayNow}
          className="rounded-md bg-[#22C55E] px-5 py-2.5 font-pixel text-xs text-[#06120B] transition-colors hover:bg-[#4ADE80] cursor-pointer"
        >
          Back to Cabinet
        </button>
      </div>
    </div>
  );
}
