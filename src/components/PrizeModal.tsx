import React, { useEffect } from 'react';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { soundEngine } from '../utils/sound';
import { DiamondIcon } from './DiamondIcon';

export interface PrizeWinner {
  name: string;
  score: number;
}

interface PrizeModalProps {
  winners: PrizeWinner[];
  t: Translations;
  onContinue: () => void;
}

export const PrizeModal: React.FC<PrizeModalProps> = ({
  winners,
  t,
  onContinue,
}) => {
  useEffect(() => {
    soundEngine.playPrizeFanfare();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onContinue]);

  const isMultiWinner = winners.length > 1;
  const primary = winners[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prize-modal-title"
      data-testid="prize-modal"
    >
      <div className="animate-modal-in w-full max-w-md rounded-3xl bg-[#FFFDF7] text-stone-900 shadow-2xl border-4 border-amber-400 overflow-hidden text-center">
        {/* Prize Celebration Header */}
        <div className="bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 px-6 py-7 text-stone-950 relative">
          <div className="mx-auto w-20 h-20 rounded-2xl bg-white/90 shadow-lg flex items-center justify-center mb-3 relative animate-diamond-discover">
            <Gift className="w-11 h-11 text-amber-600" aria-hidden="true" />
            <Sparkles
              className="w-5 h-5 text-sky-500 absolute -top-1.5 -right-1.5"
              aria-hidden="true"
            />
          </div>
          <h2
            id="prize-modal-title"
            className="text-3xl sm:text-4xl font-bold leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t.prizeTitle}
          </h2>
        </div>

        {/* Prize Body */}
        <div className="p-6 space-y-5">
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-4 flex flex-col items-center gap-2.5">
            <DiamondIcon className="w-12 h-12" />
            {isMultiWinner ? (
              <>
                <p className="text-base sm:text-lg font-bold text-stone-800 leading-snug">
                  {t.prizeMultiMessage(winners.map((w) => w.name).join(' & '))}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                  {winners.map((w, idx) => (
                    <div key={`${w.name}-${idx}`} className="text-center">
                      <p className="text-xs font-bold text-stone-600">{w.name}</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-amber-600">
                        {w.score}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-base sm:text-lg font-bold text-stone-800 leading-snug">
                  {t.prizeMessage(primary.name, primary.score)}
                </p>
                <p
                  className="text-3xl font-bold font-mono tabular-nums text-amber-600"
                  data-testid="prize-score-value"
                >
                  {primary.score}
                </p>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onContinue}
            autoFocus
            data-testid="prize-continue-button"
            className="w-full min-h-[54px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:translate-y-0.5 text-white font-bold text-lg shadow-[0_4px_0_#047857] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span>{t.prizeContinue}</span>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
