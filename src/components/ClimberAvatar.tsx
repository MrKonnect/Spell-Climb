import React from 'react';
import { motion } from 'motion/react';
import { ClimberCharacter } from '../types';

interface ClimberAvatarProps {
  character: ClimberCharacter;
  mood?: 'idle' | 'climbing' | 'celebrating' | 'thinking' | 'oops';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const CLIMBER_DETAILS: Record<ClimberCharacter, { name: string; title: string; color: string; bg: string }> = {
  fox: { name: 'Rusty', title: 'Swift Scout', color: 'text-amber-600', bg: 'bg-amber-100' },
  bear: { name: 'Barnaby', title: 'Brave Hiker', color: 'text-amber-800', bg: 'bg-amber-200' },
  rabbit: { name: 'Pip', title: 'Speedy Climber', color: 'text-pink-600', bg: 'bg-pink-100' },
  hiker: { name: 'Alex', title: 'Summit Seeker', color: 'text-emerald-700', bg: 'bg-emerald-100' },
};

export const ClimberAvatar: React.FC<ClimberAvatarProps> = ({
  character,
  mood = 'idle',
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-10 h-10 text-xl',
    md: 'w-16 h-16 text-3xl',
    lg: 'w-24 h-24 text-5xl',
    xl: 'w-32 h-32 text-6xl',
  };

  const getEmoji = () => {
    switch (character) {
      case 'fox':
        if (mood === 'celebrating') return '🦊🎉';
        if (mood === 'oops') return '🦊💭';
        return '🦊';
      case 'bear':
        if (mood === 'celebrating') return '🐻🎊';
        if (mood === 'oops') return '🐻💡';
        return '🐻';
      case 'rabbit':
        if (mood === 'celebrating') return '🐰🌟';
        if (mood === 'oops') return '🐰🥕';
        return '🐰';
      case 'hiker':
      default:
        if (mood === 'celebrating') return '🧗🏆';
        if (mood === 'oops') return '🧗🤔';
        return '🧗';
    }
  };

  return (
    <motion.div
      id={`climber-avatar-${character}`}
      className={`relative inline-flex items-center justify-center rounded-2xl select-none ${CLIMBER_DETAILS[character].bg} ${sizeClasses[size]} ${className}`}
      animate={
        mood === 'climbing'
          ? { y: [0, -6, 0], rotate: [-2, 2, -2] }
          : mood === 'celebrating'
          ? { y: [0, -10, 0], scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] }
          : mood === 'oops'
          ? { x: [-3, 3, -3, 3, 0] }
          : { y: [0, -2, 0] }
      }
      transition={{
        duration: mood === 'celebrating' ? 0.6 : mood === 'climbing' ? 0.8 : mood === 'oops' ? 0.4 : 2,
        repeat: mood === 'oops' ? 0 : Infinity,
        ease: 'easeInOut',
      }}
    >
      <span className="drop-shadow-sm leading-none flex items-center justify-center">
        {getEmoji()}
      </span>
      {mood === 'celebrating' && (
        <motion.span
          className="absolute -top-2 -right-2 text-base"
          animate={{ scale: [0, 1.3, 1], rotate: [0, 20, 0] }}
          transition={{ duration: 0.5 }}
        >
          ✨
        </motion.span>
      )}
    </motion.div>
  );
};
