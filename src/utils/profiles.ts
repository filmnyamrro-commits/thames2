import { PlayerProfile, ProfileAvatarId, ProfileColorId } from '../types/game';

export const PROFILE_STORAGE_KEY = 'digging_soil_player_profile_v1';

export const AVATAR_IDS: ProfileAvatarId[] = [
  'gem',
  'crown',
  'star',
  'rocket',
  'pickaxe',
  'compass',
];

export const COLOR_IDS: ProfileColorId[] = ['sky', 'emerald', 'amber', 'rose', 'violet'];

export const DEFAULT_PLAYER_PROFILE: PlayerProfile = {
  name: '',
  avatar: 'gem',
  color: 'sky',
};

export interface ProfileColorTheme {
  badgeBg: string;
  badgeBorder: string;
  iconText: string;
  swatchBg: string;
}

export const PROFILE_COLOR_STYLES: Record<ProfileColorId, ProfileColorTheme> = {
  sky: {
    badgeBg: 'bg-sky-500/20',
    badgeBorder: 'border-sky-400/60',
    iconText: 'text-sky-300',
    swatchBg: 'bg-sky-500',
  },
  emerald: {
    badgeBg: 'bg-emerald-500/20',
    badgeBorder: 'border-emerald-400/60',
    iconText: 'text-emerald-300',
    swatchBg: 'bg-emerald-500',
  },
  amber: {
    badgeBg: 'bg-amber-500/20',
    badgeBorder: 'border-amber-400/60',
    iconText: 'text-amber-300',
    swatchBg: 'bg-amber-400',
  },
  rose: {
    badgeBg: 'bg-rose-500/20',
    badgeBorder: 'border-rose-400/60',
    iconText: 'text-rose-300',
    swatchBg: 'bg-rose-500',
  },
  violet: {
    badgeBg: 'bg-violet-500/20',
    badgeBorder: 'border-violet-400/60',
    iconText: 'text-violet-300',
    swatchBg: 'bg-violet-500',
  },
};

export function loadPlayerProfile(): PlayerProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PLAYER_PROFILE;
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    if (!parsed || typeof parsed !== 'object') {
      return DEFAULT_PLAYER_PROFILE;
    }

    const name = typeof parsed.name === 'string' ? parsed.name.slice(0, 24) : '';
    const avatar = AVATAR_IDS.includes(parsed.avatar as ProfileAvatarId)
      ? (parsed.avatar as ProfileAvatarId)
      : DEFAULT_PLAYER_PROFILE.avatar;
    const color = COLOR_IDS.includes(parsed.color as ProfileColorId)
      ? (parsed.color as ProfileColorId)
      : DEFAULT_PLAYER_PROFILE.color;

    return { name, avatar, color };
  } catch {
    return DEFAULT_PLAYER_PROFILE;
  }
}

export function getDisplayProfileName(profile: PlayerProfile, fallbackName: string): string {
  return profile.name.trim() || fallbackName;
}
