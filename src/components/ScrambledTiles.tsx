import React from 'react';
import { motion } from 'motion/react';
import { Shuffle, Zap, AlertTriangle } from 'lucide-react';
import { StageTwist } from '../types';

interface ScrambledTilesProps {
  scrambledLetters: { id: string; letter: string; isDecoy?: boolean }[];
  usedTileIds: Set<string>;
  onTileClick: (id: string, letter: string) => void;
  onShuffle: () => void;
  disabled?: boolean;
  stageTwist?: StageTwist;
}

export const ScrambledTiles: React.FC<ScrambledTilesProps> = ({
  scrambledLetters,
  usedTileIds,
  onTileClick,
  onShuffle,
  disabled = false,
  stageTwist,
}) => {
  const hasDecoys = Boolean(stageTwist && stageTwist.decoysCount > 0);

  return (
    <div className="flex flex-col items-center my-3 w-full">
      <div className="flex items-center justify-between w-full max-w-md px-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
            <span>🔤 Scrambled Letters</span>
          </span>

          {stageTwist && (
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded-full border shadow-2xs flex items-center gap-1 ${
                stageTwist.isSummitBoss
                  ? 'bg-amber-400 text-amber-950 border-amber-500 animate-pulse'
                  : hasDecoys
                  ? 'bg-rose-100 text-rose-900 border-rose-200'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}
            >
              <span>{stageTwist.icon}</span>
              <span>{stageTwist.title}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          id="btn-shuffle-scrambled"
          onClick={onShuffle}
          disabled={disabled}
          className="flex items-center gap-1.5 text-xs font-black text-sky-900 bg-white hover:bg-sky-50 px-3 py-1.5 rounded-xl border-2 border-sky-200 shadow-[0_3px_0_#bae6fd] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
          title="Shuffle letters"
        >
          <Shuffle className="w-3.5 h-3.5 text-sky-600" />
          <span>Shuffle</span>
        </button>
      </div>

      {/* Stage Twist Description Pill if decoys or boss */}
      {stageTwist && hasDecoys && (
        <div className="mb-2 max-w-md w-full px-3 py-1 bg-amber-50/90 border border-amber-200 rounded-xl text-[11px] font-bold text-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>{stageTwist.description}</span>
          </div>
          <span className="bg-amber-200 text-amber-950 text-[10px] font-black px-1.5 py-0.2 rounded-md shrink-0">
            +{stageTwist.decoysCount} Decoy{stageTwist.decoysCount > 1 ? 's' : ''}
          </span>
        </div>
      )}

      <div
        id="scrambled-tiles-tray"
        className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 p-3.5 bg-white/70 backdrop-blur-xs border-2 border-white rounded-2xl shadow-xs max-w-lg"
      >
        {scrambledLetters.map((tile, idx) => {
          const isUsed = usedTileIds.has(tile.id);

          return (
            <motion.button
              key={tile.id}
              id={`scrambled-tile-${idx}-${tile.letter}`}
              type="button"
              disabled={disabled || isUsed}
              onClick={() => !isUsed && onTileClick(tile.id, tile.letter)}
              className={`w-11 h-11 sm:w-13 sm:h-13 rounded-2xl font-black text-2xl sm:text-3xl flex items-center justify-center select-none transition-all ${
                isUsed
                  ? 'bg-slate-200 border-2 border-slate-300 text-slate-400 opacity-40 cursor-not-allowed scale-90'
                  : 'bg-amber-400 hover:bg-amber-300 text-amber-950 border-2 border-amber-300 shadow-[0_4px_0_#d97706] active:translate-y-1 active:shadow-none cursor-pointer'
              }`}
              whileHover={!isUsed ? { scale: 1.06 } : {}}
              whileTap={!isUsed ? { scale: 0.94 } : {}}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: isUsed ? 0.9 : 1, opacity: isUsed ? 0.4 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <span className="leading-none drop-shadow-xs">{tile.letter.toUpperCase()}</span>
            </motion.button>
          );
        })}
      </div>
      <p className="text-[11px] text-sky-900/60 mt-2 font-bold">
        Tap letters or type on keyboard • Auto-checks instantly when full!
      </p>
    </div>
  );
};
