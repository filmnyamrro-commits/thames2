import React from 'react';
import { Translations } from '../i18n/translations';
import { GradeLevel } from '../types/game';

interface GradeSelectorProps {
  grade: GradeLevel;
  disabled?: boolean;
  t: Translations;
  onSelect: (grade: GradeLevel) => void;
}

const GRADE_OPTIONS: GradeLevel[] = [
  'grade1',
  'grade2',
  'grade3',
  'grade4',
  'grade5',
  'grade6',
];

export const GradeSelector: React.FC<GradeSelectorProps> = ({
  grade,
  disabled = false,
  t,
  onSelect,
}) => {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
      {GRADE_OPTIONS.map((option) => {
        const isActive = grade === option;
        return (
          <button
            key={option}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(option)}
            aria-pressed={isActive}
            data-testid={`grade-option-${option}`}
            className={`min-h-[44px] rounded-xl px-2.5 py-2 border-2 transition-all flex items-center justify-center text-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
              disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
            } ${
              isActive
                ? 'bg-sky-500 text-white border-sky-300 shadow-[0_3px_0_#0369a1]'
                : 'bg-[#1D120B] text-amber-100/85 border-[#4A2E1B] hover:border-amber-300/60 hover:bg-[#26180F]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="text-xs sm:text-sm font-bold leading-none">
              {t.grades[option]}
            </span>
          </button>
        );
      })}
    </div>
  );
};
