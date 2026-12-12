import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LetterSlotsProps {
  wordLength: number;
  enteredLetters: string[];
  revealedIndices?: Set<number>;
  isError?: boolean;
  isSuccess?: boolean;
  onSlotClick?: (index: number) => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  scale: number;
  color: string;
  shape: 'circle' | 'star' | 'sparkle';
  delay: number;
}

// Generate subtle burst particles per slot
const generateSlotParticles = (slotIndex: number): Particle[] => {
  const colors = ['#10b981', '#34d399', '#6ee7b7', '#f59e0b', '#fbbf24', '#38bdf8', '#ffffff'];
  const particles: Particle[] = [];
  const count = 7;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 2 * Math.PI + (Math.random() * 0.4 - 0.2);
    const distance = 24 + Math.random() * 26;
    particles.push({
      id: slotIndex * 100 + i,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 8, // slight upward bias
      scale: 0.6 + Math.random() * 0.6,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'sparkle' : 'circle',
      delay: (slotIndex * 0.04) + (i * 0.02),
    });
  }

  return particles;
};

export const LetterSlots: React.FC<LetterSlotsProps> = ({
  wordLength,
  enteredLetters,
  revealedIndices = new Set(),
  isError = false,
  isSuccess = false,
  onSlotClick,
}) => {
  // Support flexible slot count when extra letters are entered for tactical words up to 5 letters
  const totalSlots = Math.max(wordLength, enteredLetters.length);
  const slots = Array.from({ length: totalSlots }, (_, i) => i);

  // Responsive slot sizing based on word length
  const getSlotSizeClass = (len: number) => {
    if (len <= 4) return 'w-14 h-16 sm:w-18 sm:h-20 text-3xl sm:text-4xl rounded-2xl';
    if (len <= 6) return 'w-11 h-14 sm:w-15 sm:h-18 text-2xl sm:text-3xl rounded-2xl';
    if (len <= 8) return 'w-9 h-12 sm:w-13 sm:h-16 text-xl sm:text-2xl rounded-xl';
    return 'w-8 h-11 sm:w-11 sm:h-14 text-lg sm:text-xl rounded-xl';
  };

  const slotSizeClass = getSlotSizeClass(totalSlots);

  return (
    <div className="flex flex-col items-center justify-center my-4 w-full relative">
      <motion.div
        id="letter-slots-container"
        className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 max-w-full px-2 relative"
        animate={isError ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        {slots.map((idx) => {
          const isBonusSlot = idx >= wordLength;
          const letter = enteredLetters[idx] || '';
          const isFilled = letter !== '';
          const isCurrentTarget = enteredLetters.length === idx;
          const isRevealedByHint = revealedIndices.has(idx);
          const particles = isSuccess ? generateSlotParticles(idx) : [];

          return (
            <motion.div
              key={`slot-wrapper-${idx}`}
              className="relative inline-flex items-center justify-center"
              initial={false}
              animate={
                isSuccess
                  ? {
                      y: [0, -10, 0],
                      scale: [1, 1.08, 1.05],
                      transition: {
                        delay: idx * 0.05,
                        duration: 0.45,
                        ease: 'easeOut',
                      },
                    }
                  : {}
              }
            >
              <motion.button
                id={`letter-slot-${idx}`}
                type="button"
                onClick={() => onSlotClick && isFilled && onSlotClick(idx)}
                className={`relative flex items-center justify-center font-black select-none transition-all ${slotSizeClass} ${
                  isSuccess
                    ? 'bg-emerald-500 text-white border-4 border-white shadow-[0_6px_0_#059669]'
                    : isError
                    ? 'bg-rose-500 text-white border-4 border-white shadow-[0_6px_0_#be123c]'
                    : isRevealedByHint
                    ? 'bg-amber-300 text-amber-950 border-4 border-white shadow-[0_4px_0_#d97706]'
                    : isFilled && isBonusSlot
                    ? 'bg-amber-50 text-amber-950 border-4 border-amber-300 shadow-[0_5px_0_#f59e0b] hover:border-amber-400 cursor-pointer'
                    : isFilled
                    ? 'bg-white text-sky-950 border-4 border-white shadow-[0_5px_0_#cbd5e1] hover:border-rose-300 cursor-pointer'
                    : isCurrentTarget
                    ? 'bg-white/70 border-4 border-dashed border-sky-400 text-sky-400 shadow-inner animate-pulse'
                    : 'bg-white/40 border-4 border-dashed border-white/80 text-sky-900/30'
                }`}
                whileHover={isFilled && !isSuccess ? { scale: 1.05 } : {}}
                whileTap={isFilled && !isSuccess ? { scale: 0.95 } : {}}
              >
                <AnimatePresence mode="popLayout">
                  {isFilled ? (
                    <motion.span
                      key={`letter-${letter}-${idx}`}
                      initial={{ scale: 0.3, y: -10, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      exit={{ scale: 0.2, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                      className="leading-none"
                    >
                      {letter.toUpperCase()}
                    </motion.span>
                  ) : (
                    <span className="text-sky-900/40 text-xs font-black select-none">
                      {idx + 1}
                    </span>
                  )}
                </AnimatePresence>

                {/* Hint badge indicator */}
                {isRevealedByHint && !isSuccess && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-amber-400 rounded-full text-[10px] text-amber-950 font-black flex items-center justify-center border-2 border-white shadow-xs">
                    💡
                  </span>
                )}

                {/* Slot index number label on bottom */}
                <div className="absolute -bottom-5 left-1/2 transform -translate-x-1/2 text-[10px] font-black text-sky-900/50 select-none">
                  _{idx + 1}_
                </div>
              </motion.button>

              {/* Subtle Emitter Particle Bursts around each slot when correct */}
              <AnimatePresence>
                {isSuccess && (
                  <div
                    key={`particles-${idx}`}
                    className="absolute inset-0 pointer-events-none flex items-center justify-center z-20 overflow-visible"
                  >
                    {particles.map((p) => (
                      <motion.span
                        key={p.id}
                        initial={{
                          x: 0,
                          y: 0,
                          scale: 0.2,
                          opacity: 1,
                        }}
                        animate={{
                          x: p.x,
                          y: p.y,
                          scale: [0.2, p.scale, 0],
                          opacity: [1, 0.9, 0],
                        }}
                        transition={{
                          duration: 0.7,
                          delay: p.delay,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          backgroundColor: p.shape === 'circle' ? p.color : 'transparent',
                          color: p.color,
                        }}
                        className={`absolute rounded-full shadow-2xs ${
                          p.shape === 'circle'
                            ? 'w-2 h-2'
                            : 'text-[11px] font-bold leading-none select-none drop-shadow-xs'
                        }`}
                      >
                        {p.shape === 'star' ? '✦' : p.shape === 'sparkle' ? '★' : ''}
                      </motion.span>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};
