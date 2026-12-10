import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { PlayerProfile } from '../types/game';
import { getDisplayProfileName } from '../utils/profiles';
import { ProfileAvatar } from './ProfileAvatar';
import { ProfileEditor } from './ProfileEditor';

interface ProfileModalProps {
  profile: PlayerProfile;
  t: Translations;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  t,
  onUpdateProfile,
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

  const displayName = getDisplayProfileName(profile, t.defaultPlayerName);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-[#26170E] text-amber-50 shadow-2xl border-4 border-[#5C3A23] overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-5 py-4 bg-[#2E1D12] border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ProfileAvatar avatar={profile.avatar} color={profile.color} size="md" />
            <div className="min-w-0">
              <h2
                id="profile-modal-title"
                className="text-xl sm:text-2xl font-bold text-amber-100 leading-tight truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t.editProfile}
              </h2>
              <p className="text-xs font-semibold text-amber-200/75 truncate">{displayName}</p>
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

        {/* Profile Editor */}
        <div className="p-5 space-y-5">
          <ProfileEditor profile={profile} t={t} onUpdateProfile={onUpdateProfile} />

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
