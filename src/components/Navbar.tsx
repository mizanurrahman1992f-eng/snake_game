import type { AppView } from '../types/game';

interface NavbarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onNewGame: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'play', label: 'Play' },
  { id: 'scores', label: 'High Scores' },
  { id: 'manual', label: 'Manual' },
  { id: 'settings', label: 'Settings' },
];

export function Navbar({ activeView, onSelectView, onNewGame }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#223027] bg-[#0A0E0C]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#play"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('play');
          }}
          className="font-pixel text-base sm:text-lg tracking-tight text-[#4ADE80] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4ADE80]"
        >
          Retro Snake
        </a>

        {/* Zone 2: 4 single-line text nav links */}
        <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-7 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4ADE80] ${
                  isActive
                    ? 'text-[#E6F0EA]'
                    : 'text-[#8DA195] hover:text-[#E6F0EA]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#22C55E] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onNewGame}
            className="rounded-md bg-[#22C55E] px-4 py-2 text-xs sm:text-sm font-semibold text-[#06120B] transition-colors duration-150 hover:bg-[#4ADE80] active:translate-y-px whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80]"
          >
            New Game
          </button>
        </div>
      </div>
    </header>
  );
}
