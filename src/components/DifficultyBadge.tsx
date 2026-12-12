import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Footprints, Mountain, MountainSnow, Sparkles } from 'lucide-react';
import { DifficultyMode } from '../types';
import { DIFFICULTY_DETAILS } from '../utils/difficulty';

interface DifficultyBadgeProps {
  difficulty: DifficultyMode;
  onCycle?: () => void;
  justUpdated?: boolean;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({
  difficulty,
  onCycle,
  justUpdated = false,
}) => {
  return (
    <div className="relative inline-flex items-center">
      {/* Expanding Aura Ring when difficulty updates */}
      <AnimatePresence>
        {justUpdated && (
          <motion.span
            key={`pulse-${difficulty}`}
            initial={{ scale: 0.85, opacity: 0.95 }}
            animate={{ scale: [1, 1.45, 1.75], opacity: [0.95, 0.45, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className={`absolute inset-0 rounded-xl pointer-events-none ${
              difficulty === 'novice'
                ? 'ring-4 ring-emerald-400 bg-emerald-400/25'
                : difficulty === 'amateur'
                ? 'ring-4 ring-amber-400 bg-amber-400/30'
                : 'ring-4 ring-rose-400 bg-rose-400/30'
            }`}
          />
        )}
      </AnimatePresence>

      {/* Pop-up Toast Pill when updated */}
      <AnimatePresence>
        {justUpdated && (
          <motion.span
            key={`toast-${difficulty}`}
            initial={{ opacity: 0, y: 0, scale: 0.7 }}
            animate={{ opacity: 1, y: -26, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider text-white bg-slate-900/90 backdrop-blur-xs border border-white/30 shadow-md flex items-center gap-1 z-30 pointer-events-none"
          >
            <Sparkles className="w-2.5 h-2.5 text-yellow-300 animate-spin" />
            <span>Difficulty Upgraded!</span>
          </motion.span>
        )}
      </AnimatePresence>

      {/* Animated Difficulty Badge */}
      <AnimatePresence mode="wait">
        <motion.button
          key={difficulty}
          type="button"
          id="challenge-card-difficulty-indicator"
          onClick={onCycle}
          initial={{
            scale: 0.65,
            opacity: 0,
            y: 10,
            rotateX: 55,
            filter: 'blur(3px)',
          }}
          animate={{
            scale: [0.65, 1.12, 1],
            opacity: 1,
            y: 0,
            rotateX: 0,
            filter: 'blur(0px)',
          }}
          exit={{
            scale: 0.75,
            opacity: 0,
            y: -10,
            rotateX: -55,
            filter: 'blur(3px)',
          }}
          transition={{
            type: 'spring',
            stiffness: 420,
            damping: 20,
            mass: 0.75,
          }}
          whileHover={{ scale: 1.05, y: -1 }}
          whileTap={{ scale: 0.95 }}
          className={`relative overflow-hidden flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-2 text-xs font-black shadow-xs transition-colors cursor-pointer select-none ${
            difficulty === 'novice'
              ? 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-950 border-emerald-300 shadow-[0_2px_8px_rgba(16,185,129,0.2)]'
              : difficulty === 'amateur'
              ? 'bg-gradient-to-r from-amber-100 to-orange-100 text-amber-950 border-amber-300 shadow-[0_2px_8px_rgba(245,158,11,0.25)]'
              : 'bg-gradient-to-r from-rose-100 via-pink-100 to-fuchsia-100 text-rose-950 border-rose-300 shadow-[0_2px_8px_rgba(244,63,94,0.25)]'
          }`}
          title={`Difficulty: ${DIFFICULTY_DETAILS[difficulty].label} (${DIFFICULTY_DETAILS[difficulty].description}) • Tap to cycle difficulty`}
        >
          {/* Light shimmer sweep reflection */}
          <motion.span
            initial={{ x: '-150%' }}
            animate={{ x: '250%' }}
            transition={{ duration: 0.85, delay: 0.1, ease: 'easeInOut' }}
            className="absolute inset-0 w-2/3 bg-gradient-to-r from-transparent via-white/60 to-transparent skew-x-12 pointer-events-none"
          />

          {/* Animated Icon */}
          <motion.span
            initial={{ rotate: -35, scale: 0.3 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 16, delay: 0.05 }}
            className="shrink-0 flex items-center"
          >
            {difficulty === 'novice' && (
              <Footprints className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            )}
            {difficulty === 'amateur' && (
              <Mountain className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            )}
            {difficulty === 'pro' && (
              <MountainSnow className="w-3.5 h-3.5 text-rose-700 shrink-0" />
            )}
          </motion.span>

          {/* Label with slide reveal */}
          <motion.span
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, delay: 0.08 }}
            className="capitalize"
          >
            {difficulty}
          </motion.span>

          {/* Emoji with pop */}
          <motion.span
            initial={{ scale: 0, rotate: 30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 15, delay: 0.12 }}
            className="text-[11px] leading-none select-none"
          >
            {DIFFICULTY_DETAILS[difficulty].icon}
          </motion.span>
        </motion.button>
      </AnimatePresence>
    </div>
  );
};
