import React from 'react';
import { User, Users } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { PlayerCount } from '../types/game';

interface MultiplayerToggleProps {
  playerCount: PlayerCount;
  disabled?: boolean;
  t: Translations;
  onChange: (count: PlayerCount) => void;
}

export const MultiplayerToggle: React.FC<MultiplayerToggleProps> = ({
  playerCount,
  disabled = false,
  t,
  onChange,
}) => {
  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D120B] border-2 border-[#4A2E1B] p-1"
      role="group"
      aria-label={t.multiplayer}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(1)}
        aria-pressed={playerCount === 1}
        data-testid="player-count-1"
        className={`min-h-[42px] px-3.5 py-2 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
        } ${
          playerCount === 1
            ? 'bg-sky-500 text-white shadow-[0_2px_0_#0369a1]'
            : 'text-amber-100/80 hover:text-amber-50 hover:bg-white/5'
        }`}
      >
        <User className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t.onePlayer}</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(2)}
        aria-pressed={playerCount === 2}
        data-testid="player-count-2"
        className={`min-h-[42px] px-3.5 py-2 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
        } ${
          playerCount === 2
            ? 'bg-emerald-500 text-white shadow-[0_2px_0_#047857]'
            : 'text-amber-100/80 hover:text-amber-50 hover:bg-white/5'
        }`}
      >
        <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t.twoPlayers}</span>
      </button>
    </div>
  );
};
