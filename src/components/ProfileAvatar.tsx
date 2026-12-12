import React from 'react';
import { User, Sparkles } from 'lucide-react';
import { ClimberCharacter, UserProfile } from '../types';
import { ClimberAvatar } from './ClimberAvatar';

interface ProfileAvatarProps {
  profile?: UserProfile;
  fallbackClimber?: ClimberCharacter;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showBadge?: boolean;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  profile,
  fallbackClimber = 'fox',
  size = 'md',
  className = '',
  showBadge = false,
}) => {
  const sizeClasses = {
    xs: 'w-7 h-7 text-xs border-2',
    sm: 'w-9 h-9 text-sm border-2',
    md: 'w-12 h-12 text-base border-3',
    lg: 'w-16 h-16 text-xl border-4',
    xl: 'w-24 h-24 text-3xl border-4',
  };

  const hasCustomAvatar = Boolean(profile?.avatarUrl);

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <div
        className={`${sizeClasses[size]} rounded-full overflow-hidden border-white shadow-md bg-gradient-to-tr from-sky-400 to-amber-300 flex items-center justify-center`}
      >
        {hasCustomAvatar ? (
          <img
            src={profile!.avatarUrl}
            alt={profile?.username || 'Player Avatar'}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : fallbackClimber ? (
          <div className="scale-75 transform">
            <ClimberAvatar
              character={fallbackClimber}
              mood="idle"
              size={size === 'xl' ? 'lg' : size === 'lg' ? 'md' : 'sm'}
            />
          </div>
        ) : (
          <User className="w-1/2 h-1/2 text-white" />
        )}
      </div>

      {showBadge && (
        <div className="absolute -bottom-1 -right-1 bg-amber-400 text-amber-950 p-1 rounded-full border-2 border-white shadow-xs">
          <Sparkles className="w-2.5 h-2.5 fill-amber-950" />
        </div>
      )}
    </div>
  );
};
