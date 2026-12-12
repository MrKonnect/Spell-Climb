import React from 'react';
import { motion } from 'motion/react';
import { MountainCamp, ClimberCharacter } from '../types';
import { MOUNTAIN_CAMPS } from '../data/words';
import { Check, Sparkles } from 'lucide-react';
import { ClimberAvatar } from './ClimberAvatar';

interface MountainClimbVisualProps {
  currentLevel: number;
  climber: ClimberCharacter;
  isCelebrating?: boolean;
  onCampClick?: (camp: MountainCamp) => void;
  compact?: boolean;
  score?: number;
  currentChallenge?: number;
  challengesPerLevel?: number;
}

export const MountainClimbVisual: React.FC<MountainClimbVisualProps> = ({
  currentLevel,
  climber,
  isCelebrating = false,
  compact = false,
  score = 0,
  currentChallenge = 1,
  challengesPerLevel = 5,
}) => {
  const currentCamp = MOUNTAIN_CAMPS.find((c) => c.level === currentLevel) || MOUNTAIN_CAMPS[0];
  const progressPercent = Math.min(
    100,
    Math.round(
      (((currentLevel - 1) * challengesPerLevel + (currentChallenge - 1)) /
        ((MOUNTAIN_CAMPS.length - 1) * challengesPerLevel)) *
        100
    )
  );

  if (compact) {
    return (
      <div id="mountain-climb-compact" className="w-full bg-white/70 backdrop-blur-md rounded-3xl p-4 border-4 border-white shadow-xl">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{currentCamp.badge}</span>
            <div>
              <span className="text-[10px] font-black text-sky-600 uppercase tracking-widest">
                Level {currentLevel} • {currentCamp.altitude}m
              </span>
              <h3 className="text-sm font-black text-sky-900 leading-tight">
                {currentCamp.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Word Progress in Level */}
            <div className="flex items-center gap-1 bg-amber-300 text-amber-950 px-2.5 py-1 rounded-full border border-amber-400 font-black text-xs shadow-xs">
              <span>Word {currentChallenge}/{challengesPerLevel}</span>
            </div>

            <div className="flex items-center gap-1 bg-sky-100/80 px-2.5 py-1 rounded-full border border-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              <span className="text-xs font-black text-sky-900">
                {currentCamp.wordLength}L
              </span>
            </div>
          </div>
        </div>

        {/* Mini progress track */}
        <div className="relative pt-3 pb-1">
          <div className="h-3 w-full bg-sky-200/80 rounded-full overflow-hidden border border-white">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-400 via-sky-400 to-yellow-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>

          {/* Stepper nodes */}
          <div className="flex justify-between items-center -mt-4 relative px-1">
            {MOUNTAIN_CAMPS.map((camp) => {
              const isPast = camp.level < currentLevel;
              const isCurrent = camp.level === currentLevel;

              return (
                <div
                  key={camp.level}
                  className="flex flex-col items-center relative"
                  title={`${camp.name} - ${camp.wordLength} Letters`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${
                      isPast
                        ? 'bg-emerald-500 text-white border-white shadow-sm'
                        : isCurrent
                        ? 'bg-yellow-400 text-yellow-950 border-white ring-4 ring-yellow-200 shadow-md scale-110'
                        : 'bg-white text-sky-400 border-sky-300 opacity-60'
                    }`}
                  >
                    {isPast ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <span>{camp.level}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Full Mountain Sidebar (Sleek Interface style)
  return (
    <div
      id="mountain-climb-full"
      className="w-full h-full min-h-[580px] bg-white/60 backdrop-blur-md rounded-3xl p-6 border-4 border-white flex flex-col justify-between shadow-xl relative overflow-hidden"
    >
      {/* Title Header */}
      <div className="text-center mb-3">
        <div className="text-xs font-bold text-sky-600 uppercase tracking-widest">Progress</div>
        <div className="text-2xl font-black text-sky-900 tracking-tight">SPELL CLIMB</div>
        <div className="text-xs font-extrabold text-sky-700 mt-0.5">
          Level {currentLevel} • Word {currentChallenge} of {challengesPerLevel}
        </div>
      </div>

      {/* Mountain Vertical Path Line and Nodes */}
      <div className="flex-1 flex flex-col-reverse justify-between py-2 relative">
        {/* Mountain Path Center Line */}
        <div className="absolute left-7 top-2 bottom-2 w-1.5 bg-sky-200 rounded-full" />

        {/* Level Nodes */}
        {MOUNTAIN_CAMPS.map((camp) => {
          const isPast = camp.level < currentLevel;
          const isCurrent = camp.level === currentLevel;
          const isSummit = camp.level === MOUNTAIN_CAMPS.length;

          return (
            <div
              key={camp.level}
              id={`mountain-node-level-${camp.level}`}
              className={`relative flex items-center gap-3 transition-all ${
                !isPast && !isCurrent ? 'opacity-60' : 'opacity-100'
              }`}
            >
              {/* Circle Waypoint */}
              <div className="relative z-10">
                {isCurrent ? (
                  <motion.div
                    className="w-13 h-13 rounded-full bg-yellow-400 border-4 border-white flex items-center justify-center text-white font-black text-lg shadow-lg"
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    {camp.level}
                  </motion.div>
                ) : isPast ? (
                  <div className="w-10 h-10 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white border-2 border-sky-300 flex items-center justify-center text-sky-400 font-bold text-sm shadow-xs">
                    {camp.level}
                  </div>
                )}
              </div>

              {/* Waypoint Label */}
              <div className="flex-1 flex items-center justify-between">
                {isCurrent ? (
                  <div className="flex items-center gap-2">
                    <div className="text-[11px] font-extrabold text-sky-900 bg-white/95 px-2.5 py-1 rounded-full border border-sky-200 shadow-xs flex items-center gap-1.5">
                      <span>{camp.name}</span>
                      <span className="bg-amber-300 text-amber-950 px-1.5 py-0.2 rounded-md font-black text-[10px]">
                        {currentChallenge}/{challengesPerLevel}
                      </span>
                    </div>
                    <ClimberAvatar
                      character={climber}
                      mood={isCelebrating ? 'celebrating' : 'climbing'}
                      size="sm"
                      className="w-7 h-7 text-base"
                    />
                  </div>
                ) : isSummit ? (
                  <div className="text-xs font-black text-sky-500 uppercase tracking-wider flex items-center gap-1">
                    <span>👑 SUMMIT</span>
                  </div>
                ) : (
                  <div className="text-xs font-bold text-sky-700/80 truncate">
                    {camp.name} ({camp.wordLength}L)
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Total Score Box */}
      <div className="mt-3 bg-sky-900 rounded-2xl p-3.5 text-white text-center shadow-inner border border-sky-800">
        <div className="text-[10px] uppercase font-bold text-sky-300 tracking-wider">Total Score</div>
        <div className="text-3xl font-black tracking-wider text-yellow-300">
          {score.toString().padStart(4, '0')}
        </div>
      </div>
    </div>
  );
};

