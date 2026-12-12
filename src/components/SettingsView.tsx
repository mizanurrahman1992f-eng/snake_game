import { MODE_CONFIGS, type GameMode, type GameSettings } from '../types/game';

interface SettingsViewProps {
  settings: GameSettings;
  onUpdateSettings: (next: Partial<GameSettings>) => void;
  onPlayNow: () => void;
}

export function SettingsView({ settings, onUpdateSettings, onPlayNow }: SettingsViewProps) {
  return (
    <div className="mx-auto max-w-[720px] space-y-6">
      <div>
        <h1 className="font-pixel text-2xl text-[#4ADE80]">Cabinet Settings</h1>
        <p className="mt-1 text-sm text-[#8DA195]">
          Customize retro CRT effects, audio feedback, and your default player initials.
        </p>
      </div>

      <div className="divide-y divide-[#1E2A22] rounded-xl border border-[#223027] bg-[#111814]">
        {/* Initials */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <label htmlFor="settings-initials" className="text-sm font-medium text-[#E6F0EA]">
              Player Initials
            </label>
            <p className="mt-0.5 text-xs text-[#8DA195]">
              3-letter tag recorded with each new score on the leaderboard.
            </p>
          </div>
          <input
            id="settings-initials"
            type="text"
            maxLength={3}
            value={settings.playerInitials}
            onChange={(e) => {
              const clean = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase();
              onUpdateSettings({ playerInitials: clean || 'PLR' });
            }}
            className="w-24 rounded-md border border-[#2C3D33] bg-[#0B100D] px-3 py-2 text-center font-pixel text-sm tracking-widest text-[#4ADE80] uppercase focus:border-[#4ADE80] focus:outline-none"
          />
        </div>

        {/* Sound Effects */}
        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-medium text-[#E6F0EA]">Synthesized 8-Bit Sound</div>
            <p className="mt-0.5 text-xs text-[#8DA195]">
              Retro oscillator chimes for eating apples, bonuses, and game over.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              settings.soundEnabled
                ? 'bg-[#22C55E] text-[#06120B]'
                : 'border border-[#2B3B31] bg-[#16201A] text-[#8DA195]'
            }`}
          >
            {settings.soundEnabled ? 'Enabled' : 'Muted'}
          </button>
        </div>

        {/* CRT Scanlines */}
        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-medium text-[#E6F0EA]">CRT Scanlines</div>
            <p className="mt-0.5 text-xs text-[#8DA195]">
              Subtle horizontal monitor scanlines and edge vignette over the playfield.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.crtScanlines}
            onClick={() => onUpdateSettings({ crtScanlines: !settings.crtScanlines })}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              settings.crtScanlines
                ? 'bg-[#22C55E] text-[#06120B]'
                : 'border border-[#2B3B31] bg-[#16201A] text-[#8DA195]'
            }`}
          >
            {settings.crtScanlines ? 'On' : 'Off'}
          </button>
        </div>

        {/* Grid Lines */}
        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-medium text-[#E6F0EA]">Playfield Grid</div>
            <p className="mt-0.5 text-xs text-[#8DA195]">
              Display crisp 20×20 pixel alignment gridlines across the arena.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.showGrid}
            onClick={() => onUpdateSettings({ showGrid: !settings.showGrid })}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              settings.showGrid
                ? 'bg-[#22C55E] text-[#06120B]'
                : 'border border-[#2B3B31] bg-[#16201A] text-[#8DA195]'
            }`}
          >
            {settings.showGrid ? 'Visible' : 'Hidden'}
          </button>
        </div>

        {/* Default Game Mode */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-medium text-[#E6F0EA]">Default Mode</div>
            <p className="mt-0.5 text-xs text-[#8DA195]">
              Preferred ruleset loaded when opening the arcade cabinet.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-[#1E2A22] bg-[#0B100D] p-1">
            {(Object.keys(MODE_CONFIGS) as GameMode[]).map((modeKey) => {
              const selected = settings.defaultMode === modeKey;
              return (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => onUpdateSettings({ defaultMode: modeKey })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#22C55E] text-[#06120B] font-semibold'
                      : 'text-[#8DA195] hover:text-[#E6F0EA]'
                  }`}
                >
                  {MODE_CONFIGS[modeKey].label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={onPlayNow}
          className="rounded-md bg-[#22C55E] px-5 py-2.5 font-pixel text-xs text-[#06120B] transition-colors hover:bg-[#4ADE80] cursor-pointer"
        >
          Return to Game
        </button>
      </div>
    </div>
  );
}
