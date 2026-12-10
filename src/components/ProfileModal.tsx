import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { PlayerCount, PlayerProfile } from '../types/game';
import { getDisplayProfileName } from '../utils/profiles';
import { MultiplayerToggle } from './MultiplayerToggle';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfileEditor } from './ProfileEditor';

interface ProfileModalProps {
  playerCount: PlayerCount;
  profile1: PlayerProfile;
  profile2: PlayerProfile;
  t: Translations;
  onPlayerCountChange: (count: PlayerCount) => void;
  onUpdateProfile1: (patch: Partial<PlayerProfile>) => void;
  onUpdateProfile2: (patch: Partial<PlayerProfile>) => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  playerCount,
  profile1,
  profile2,
  t,
  onPlayerCountChange,
  onUpdateProfile1,
  onUpdateProfile2,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const p1Name = getDisplayProfileName(
    profile1,
    playerCount === 2 ? t.player1Label : t.defaultPlayerName
  );
  const p2Name = getDisplayProfileName(profile2, t.player2Label);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="animate-modal-in w-full max-w-2xl rounded-3xl bg-[#26170E] text-amber-50 shadow-2xl border-4 border-[#5C3A23] overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-5 py-4 bg-[#2E1D12] border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ProfileAvatar avatar={profile1.avatar} color={profile1.color} size="md" />
            <div className="min-w-0">
              <h2
                id="profile-modal-title"
                className="text-xl sm:text-2xl font-bold text-amber-100 leading-tight truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.editProfile}
              </h2>
              <p className="text-xs font-semibold text-amber-200/75 truncate">
                {playerCount === 2 ? `${p1Name} & ${p2Name}` : p1Name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.doneEditing}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1D120B] hover:bg-white/10 border border-[#4A2E1B] flex items-center justify-center text-amber-200 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multiplayer Switch + Profile Editors */}
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs sm:text-sm font-bold text-amber-100/90">
              {t.multiplayer}
            </span>
            <MultiplayerToggle
              playerCount={playerCount}
              t={t}
              onChange={onPlayerCountChange}
            />
          </div>

          <div
            className={`grid gap-4 ${
              playerCount === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <ProfileEditor
              profile={profile1}
              title={playerCount === 2 ? t.player1Label : undefined}
              inputId="modal-player1-name-input"
              t={t}
              onUpdateProfile={onUpdateProfile1}
            />
            {playerCount === 2 && (
              <ProfileEditor
                profile={profile2}
                title={t.player2Label}
                inputId="modal-player2-name-input"
                t={t}
                onUpdateProfile={onUpdateProfile2}
              />
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            data-testid="profile-modal-done"
            className="w-full min-h-[50px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:translate-y-0.5 text-white font-bold text-lg shadow-[0_4px_0_#047857] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <Check className="w-5 h-5" />
            <span>{t.doneEditing}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
