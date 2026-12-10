import React from 'react';
import { LogOut, RotateCcw, Trophy } from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  DifficultyLevel,
  GradeLevel,
  PlayerCount,
  PlayerProfile,
  PlayerStats,
} from '../types/game';
import { getDisplayProfileName } from '../utils/profiles';
import { DiamondIcon } from './DiamondIcon';
import { ProfileAvatar } from './ProfileAvatar';

export interface SummaryPlayerEntry {
  profile: PlayerProfile;
  stats: PlayerStats;
  fallbackName: string;
}

interface GameSummaryModalProps {
  playerCount: PlayerCount;
  players: SummaryPlayerEntry[];
  grade: GradeLevel;
  level: DifficultyLevel;
  totalDiamonds: number;
  totalBlocks: number;
  t: Translations;
  onRestart: (nextLevel?: DifficultyLevel) => void;
  onExit: () => void;
}

export const GameSummaryModal: React.FC<GameSummaryModalProps> = ({
  playerCount,
  players,
  grade,
  level,
  totalDiamonds,
  totalBlocks,
  t,
  onRestart,
  onExit,
}) => {
  const p1 = players[0];
  const p2 = players[1];

  if (playerCount === 2 && p2) {
    const p1Name = getDisplayProfileName(p1.profile, p1.fallbackName);
    const p2Name = getDisplayProfileName(p2.profile, p2.fallbackName);
    const headline =
      p1.stats.score > p2.stats.score
        ? t.winnerBanner(p1Name)
        : p2.stats.score > p1.stats.score
        ? t.winnerBanner(p2Name)
        : t.tieResult;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-xs p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="summary-modal-title"
      >
        <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-[#FFFDF7] text-stone-900 shadow-2xl border-4 border-amber-400 overflow-hidden my-auto">
          {/* Celebration Header */}
          <div className="bg-gradient-to-b from-amber-400 to-amber-500 px-6 py-5 text-stone-950 text-center relative">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-white/85 shadow-md flex items-center justify-center mb-2.5">
              <Trophy className="w-8 h-8 text-amber-600" />
            </div>
            <h2
              id="summary-modal-title"
              className="text-3xl font-bold leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {headline}
            </h2>
            <p className="text-sm font-bold text-amber-950 mt-1">
              {t.grades[grade]} · {t.levels[level].summaryName}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {players.map((entry, idx) => {
                const name = getDisplayProfileName(entry.profile, entry.fallbackName);
                const totalAns = entry.stats.correctCount + entry.stats.incorrectCount;
                const acc = totalAns > 0 ? Math.round((entry.stats.correctCount / totalAns) * 100) : 0;
                const isWinner =
                  (idx === 0 && p1.stats.score > p2.stats.score) ||
                  (idx === 1 && p2.stats.score > p1.stats.score);

                return (
                  <div
                    key={idx}
                    className={`rounded-2xl p-4 border-2 ${
                      isWinner
                        ? 'bg-amber-50 border-amber-400'
                        : 'bg-stone-100 border-stone-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <ProfileAvatar
                        avatar={entry.profile.avatar}
                        color={entry.profile.color}
                        size="sm"
                        className="bg-stone-900"
                      />
                      <p
                        className="text-base font-bold text-stone-900 truncate"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {name}
                      </p>
                    </div>

                    <p className="text-xs font-semibold text-stone-600">{t.finalScore}</p>
                    <p
                      className="text-4xl font-bold text-sky-600 tabular-nums mb-3"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {entry.stats.score}
                    </p>

                    <div className="space-y-1 text-xs font-semibold text-stone-700">
                      <div className="flex justify-between">
                        <span>{t.diamonds}</span>
                        <span className="font-mono tabular-nums font-bold">
                          {entry.stats.diamondsFound}/{Math.floor(totalDiamonds / 2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t.accuracy}</span>
                        <span className="font-mono tabular-nums font-bold">{acc}%</span>
                      </div>
                      <div className="flex justify-between text-emerald-700">
                        <span>{t.correctPointsLabel}</span>
                        <span className="font-mono tabular-nums font-bold">
                          {entry.stats.correctCount}
                        </span>
                      </div>
                      <div className="flex justify-between text-rose-700">
                        <span>{t.incorrectPointsLabel}</span>
                        <span className="font-mono tabular-nums font-bold">
                          {entry.stats.incorrectCount}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-center text-sm text-stone-600 font-medium mb-4">
              {t.excavatedSummary(totalBlocks)}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onRestart()}
                className="w-full min-h-[54px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:translate-y-0.5 text-white font-bold text-lg shadow-[0_4px_0_#047857] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <RotateCcw className="w-5 h-5 shrink-0" />
                <span>{t.playAgain}</span>
              </button>

              <button
                type="button"
                onClick={onExit}
                className="w-full min-h-[54px] rounded-2xl bg-stone-200 hover:bg-stone-300 active:translate-y-0.5 text-stone-800 font-bold text-lg shadow-[0_4px_0_#a8a29e] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>{t.exit}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Single-Player Summary Layout
  const totalAnswered = p1.stats.correctCount + p1.stats.incorrectCount;
  const accuracy =
    totalAnswered > 0 ? Math.round((p1.stats.correctCount / totalAnswered) * 100) : 0;

  let encouragement = t.encouragements.default;
  if (accuracy === 100 && totalAnswered > 0) {
    encouragement = t.encouragements.perfect;
  } else if (accuracy >= 75) {
    encouragement = t.encouragements.great;
  } else if (accuracy >= 50) {
    encouragement = t.encouragements.good;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
    >
      <div className="animate-modal-in w-full max-w-md rounded-3xl bg-[#FFFDF7] text-stone-900 shadow-2xl border-4 border-amber-400 overflow-hidden">
        {/* Celebration Header */}
        <div className="bg-gradient-to-b from-amber-400 to-amber-500 px-6 py-6 text-stone-950 text-center relative">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-white/85 shadow-md flex items-center justify-center mb-3 relative">
            <Trophy className="w-9 h-9 text-amber-600" />
            <div className="absolute -bottom-1.5 -right-1.5">
              <ProfileAvatar
                avatar={p1.profile.avatar}
                color={p1.profile.color}
                size="sm"
                className="bg-stone-900 shadow"
              />
            </div>
          </div>
          <h2
            id="summary-modal-title"
            className="text-3xl font-bold leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t.allSoilDug}
          </h2>
          <p className="text-base sm:text-lg font-bold text-amber-950 mt-1">
            {t.wellDonePlayer(getDisplayProfileName(p1.profile, p1.fallbackName))}
          </p>
          <p className="text-sm font-semibold text-amber-950/85 mt-0.5">{encouragement}</p>
        </div>

        {/* Summary Metrics */}
        <div className="p-6">
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4 text-center mb-4">
            <p className="text-xs font-bold text-sky-700 mb-0.5">
              {t.grades[grade]} · {t.levels[level].summaryName}
            </p>
            <p className="text-sm font-bold text-sky-800">{t.finalScore}</p>
            <p
              className="text-5xl font-bold text-sky-600 tabular-nums mt-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {p1.stats.score}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="rounded-2xl bg-stone-100 border border-stone-200 p-3.5 flex items-center gap-3">
              <DiamondIcon className="w-9 h-9 shrink-0" animateSparkles={false} />
              <div>
                <p className="text-xs font-semibold text-stone-600">{t.diamonds}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-stone-900">
                  {p1.stats.diamondsFound}/{totalDiamonds}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-stone-100 border border-stone-200 p-3.5">
              <p className="text-xs font-semibold text-stone-600">{t.accuracy}</p>
              <p className="text-xl font-bold font-mono tabular-nums text-stone-900 mt-0.5">
                {accuracy}%
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
              <p className="text-xs font-semibold text-emerald-800">{t.correctPointsLabel}</p>
              <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 mt-0.5">
                {p1.stats.correctCount}
              </p>
            </div>

            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5">
              <p className="text-xs font-semibold text-rose-800">{t.incorrectPointsLabel}</p>
              <p className="text-xl font-bold font-mono tabular-nums text-rose-700 mt-0.5">
                {p1.stats.incorrectCount}
              </p>
            </div>
          </div>

          <p className="text-center text-sm text-stone-600 font-medium mb-4">
            {t.excavatedSummary(totalBlocks)}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onRestart()}
              className="w-full min-h-[54px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:translate-y-0.5 text-white font-bold text-lg shadow-[0_4px_0_#047857] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <RotateCcw className="w-5 h-5 shrink-0" />
              <span>{t.playAgain}</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className="w-full min-h-[54px] rounded-2xl bg-stone-200 hover:bg-stone-300 active:translate-y-0.5 text-stone-800 font-bold text-lg shadow-[0_4px_0_#a8a29e] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>{t.exit}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
