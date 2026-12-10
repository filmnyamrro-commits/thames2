import React from 'react';
import { Check, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { PlayerProfile, ProfileAvatarId, ProfileColorId } from '../types/game';
import { AVATAR_IDS, COLOR_IDS, PROFILE_COLOR_STYLES } from '../utils/profiles';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfileEditorProps {
  profile: PlayerProfile;
  title?: string;
  inputId?: string;
  t: Translations;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({
  profile,
  title,
  inputId = 'profile-name-input',
  t,
  onUpdateProfile,
}) => {
  return (
    <div className="rounded-2xl bg-[#1D120B] border-2 border-[#4A2E1B] p-4 space-y-4">
      {title && (
        <div className="flex items-center gap-2.5 pb-2 border-b border-white/10">
          <ProfileAvatar avatar={profile.avatar} color={profile.color} size="sm" />
          <p
            className="text-sm sm:text-base font-bold text-amber-100"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </p>
        </div>
      )}

      {/* Player Name Input */}
      <div>
        <label
          htmlFor={inputId}
          className="block text-xs sm:text-sm font-bold text-amber-100/90 mb-1.5"
        >
          {t.playerNameLabel}
        </label>
        <div className="relative flex items-center">
          <input
            id={inputId}
            type="text"
            maxLength={24}
            value={profile.name}
            onChange={(e) => onUpdateProfile({ name: e.target.value })}
            placeholder={t.playerNamePlaceholder}
            data-testid={inputId}
            className="w-full min-h-[46px] rounded-xl bg-[#2E1D12] border-2 border-[#5C3A23] focus:border-sky-400 px-3.5 pr-11 py-2 text-sm sm:text-base font-bold text-amber-50 placeholder:text-amber-200/45 focus:outline-none focus-visible:ring-3 focus-visible:ring-sky-400/60 transition-colors"
          />
          {profile.name.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateProfile({ name: '' })}
              aria-label={t.clearNameAria}
              data-testid={`clear-${inputId}`}
              className="absolute right-0.5 w-10 h-10 rounded-lg flex items-center justify-center text-amber-200/70 hover:text-amber-50 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Avatar & Color Pickers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-bold text-amber-100/85 mb-1.5">{t.chooseAvatar}</p>
          <div className="flex flex-wrap gap-2">
            {AVATAR_IDS.map((avatarId: ProfileAvatarId) => {
              const isActive = profile.avatar === avatarId;
              return (
                <button
                  key={avatarId}
                  type="button"
                  aria-label={t.avatarNames[avatarId]}
                  aria-pressed={isActive}
                  onClick={() => onUpdateProfile({ avatar: avatarId })}
                  className={`min-w-[44px] min-h-[44px] rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
                    isActive
                      ? 'border-white bg-white/10 scale-105'
                      : 'border-[#4A2E1B] bg-[#26170E] hover:border-amber-300/60 opacity-80 hover:opacity-100'
                  }`}
                >
                  <ProfileAvatar avatar={avatarId} color={profile.color} size="sm" />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-amber-100/85 mb-1.5">{t.chooseColor}</p>
          <div className="flex flex-wrap gap-2">
            {COLOR_IDS.map((colorId: ProfileColorId) => {
              const isActive = profile.color === colorId;
              const theme = PROFILE_COLOR_STYLES[colorId];
              return (
                <button
                  key={colorId}
                  type="button"
                  aria-label={t.colorNames[colorId]}
                  aria-pressed={isActive}
                  onClick={() => onUpdateProfile({ color: colorId })}
                  className={`min-w-[44px] min-h-[44px] rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-sky-300 ${
                    theme.swatchBg
                  } ${
                    isActive
                      ? 'border-white scale-105 shadow-md'
                      : 'border-black/30 opacity-80 hover:opacity-100'
                  }`}
                >
                  {isActive && <Check className="w-5 h-5 text-white drop-shadow" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
