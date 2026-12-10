import {
  PlayerCount,
  PlayerProfile,
  ProfileAvatarId,
  ProfileColorId,
} from '../types/game';

export const PROFILE_STORAGE_KEY = 'digging_soil_player_profile_v1';
export const PLAYER2_PROFILE_STORAGE_KEY = 'digging_soil_player2_profile_v1';
export const PLAYER_COUNT_STORAGE_KEY = 'digging_soil_player_count_v1';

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

export const DEFAULT_PLAYER2_PROFILE: PlayerProfile = {
  name: '',
  avatar: 'rocket',
  color: 'rose',
};

export interface ProfileColorTheme {
  badgeBg: string;
  badgeBorder: string;
  iconText: string;
  swatchBg: string;
  activeBorder: string;
}

export const PROFILE_COLOR_STYLES: Record<ProfileColorId, ProfileColorTheme> = {
  sky: {
    badgeBg: 'bg-sky-500/20',
    badgeBorder: 'border-sky-400/60',
    iconText: 'text-sky-300',
    swatchBg: 'bg-sky-500',
    activeBorder: 'border-sky-400 shadow-[0_0_0_2px_rgba(56,189,248,0.35)]',
  },
  emerald: {
    badgeBg: 'bg-emerald-500/20',
    badgeBorder: 'border-emerald-400/60',
    iconText: 'text-emerald-300',
    swatchBg: 'bg-emerald-500',
    activeBorder: 'border-emerald-400 shadow-[0_0_0_2px_rgba(52,211,153,0.35)]',
  },
  amber: {
    badgeBg: 'bg-amber-500/20',
    badgeBorder: 'border-amber-400/60',
    iconText: 'text-amber-300',
    swatchBg: 'bg-amber-400',
    activeBorder: 'border-amber-400 shadow-[0_0_0_2px_rgba(251,191,36,0.35)]',
  },
  rose: {
    badgeBg: 'bg-rose-500/20',
    badgeBorder: 'border-rose-400/60',
    iconText: 'text-rose-300',
    swatchBg: 'bg-rose-500',
    activeBorder: 'border-rose-400 shadow-[0_0_0_2px_rgba(251,113,133,0.35)]',
  },
  violet: {
    badgeBg: 'bg-violet-500/20',
    badgeBorder: 'border-violet-400/60',
    iconText: 'text-violet-300',
    swatchBg: 'bg-violet-500',
    activeBorder: 'border-violet-400 shadow-[0_0_0_2px_rgba(167,139,250,0.35)]',
  },
};

export function loadPlayerProfile(
  storageKey = PROFILE_STORAGE_KEY,
  fallback = DEFAULT_PLAYER_PROFILE
): PlayerProfile {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    if (!parsed || typeof parsed !== 'object') {
      return fallback;
    }

    const name = typeof parsed.name === 'string' ? parsed.name.slice(0, 24) : '';
    const avatar = AVATAR_IDS.includes(parsed.avatar as ProfileAvatarId)
      ? (parsed.avatar as ProfileAvatarId)
      : fallback.avatar;
    const color = COLOR_IDS.includes(parsed.color as ProfileColorId)
      ? (parsed.color as ProfileColorId)
      : fallback.color;

    return { name, avatar, color };
  } catch {
    return fallback;
  }
}

export function loadPlayerCount(): PlayerCount {
  try {
    const raw = window.localStorage.getItem(PLAYER_COUNT_STORAGE_KEY);
    if (raw === '2') {
      return 2;
    }
  } catch {
    // Ignore storage access errors
  }
  return 1;
}

export function getDisplayProfileName(profile: PlayerProfile, fallbackName: string): string {
  return profile.name.trim() || fallbackName;
}
