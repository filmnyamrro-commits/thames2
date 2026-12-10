import React from 'react';
import { Compass, Crown, Gem, Pickaxe, Rocket, Star } from 'lucide-react';
import { ProfileAvatarId, ProfileColorId } from '../types/game';
import { PROFILE_COLOR_STYLES } from '../utils/profiles';

interface ProfileAvatarProps {
  avatar: ProfileAvatarId;
  color: ProfileColorId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; icon: string }> = {
  sm: { box: 'w-7 h-7 rounded-lg', icon: 'w-4 h-4' },
  md: { box: 'w-10 h-10 rounded-xl', icon: 'w-5 h-5' },
  lg: { box: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7' },
};

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  avatar,
  color,
  size = 'md',
  className = '',
}) => {
  const theme = PROFILE_COLOR_STYLES[color];
  const dims = SIZE_CLASSES[size];

  const renderIcon = () => {
    switch (avatar) {
      case 'gem':
        return <Gem className={`${dims.icon} ${theme.iconText}`} aria-hidden="true" />;
      case 'crown':
        return <Crown className={`${dims.icon} ${theme.iconText}`} aria-hidden="true" />;
      case 'star':
        return <Star className={`${dims.icon} ${theme.iconText}`} aria-hidden="true" />;
      case 'rocket':
        return <Rocket className={`${dims.icon} ${theme.iconText}`} aria-hidden="true" />;
      case 'pickaxe':
        return <Pickaxe className={`${dims.icon} ${theme.iconText}`} aria-hidden="true" />;
      case 'compass':
        return <Compass className={`${dims.icon} ${theme.iconText}`} aria-hidden="true" />;
    }
  };

  return (
    <span
      className={`${dims.box} ${theme.badgeBg} border-2 ${theme.badgeBorder} inline-flex items-center justify-center shrink-0 ${className}`}
    >
      {renderIcon()}
    </span>
  );
};
