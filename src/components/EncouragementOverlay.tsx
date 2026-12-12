import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, Trophy, Star, Award } from 'lucide-react';
import { ClimberAvatar } from './ClimberAvatar';
import { ClimberCharacter, WordItem, MountainCamp, UserProfile, StarAchievement } from '../types';
import { ProfileAvatar } from './ProfileAvatar';
import { DIFFICULTY_DETAILS } from '../utils/difficulty';

interface EncouragementOverlayProps {
  message: string;
  wordItem: WordItem;
  camp: MountainCamp;
  climber: ClimberCharacter;
  profile?: UserProfile;
  isFlawless: boolean;
  scoreGained: number;
  currentChallenge: number;
  challengesPerLevel: number;
  isLevelComplete: boolean;
  onNext: () => void;
  nextCamp?: MountainCamp;
  newStarUnlocked?: StarAchievement | null;
}

export const EncouragementOverlay: React.FC<EncouragementOverlayProps> = ({
  message,
  wordItem,
  camp,
  climber,
  profile,
  isFlawless,
  scoreGained,
  currentChallenge,
  challengesPerLevel,
  isLevelComplete,
  onNext,
  nextCamp,
  newStarUnlocked,
}) => {
  return (
    <div
      id="encouragement-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sky-950/60 backdrop-blur-md font-sans"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 400 }}
        className="w-full max-w-md bg-white/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-white text-center relative overflow-hidden"
      >
        {/* Mascot / Avatar celebrating */}
        <div className="flex justify-center mb-3">
          {profile?.avatarUrl ? (
            <ProfileAvatar profile={profile} fallbackClimber={climber} size="xl" showBadge />
          ) : (
            <ClimberAvatar character={climber} mood="celebrating" size="lg" />
          )}
        </div>

        {/* Level & Challenge badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border-2 border-sky-100 text-sky-800 rounded-full text-xs font-black mb-2 shadow-xs">
          {isLevelComplete ? (
            <>
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Camp Cleared: {camp.name}!</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              <span>
                {camp.name} • Word {currentChallenge} of {challengesPerLevel}
              </span>
            </>
          )}
        </div>

        {/* Dynamic Title */}
        <h2 className="text-2xl sm:text-3xl font-black text-sky-950 tracking-tight mb-2">
          {message}
        </h2>

        {profile?.username && (
          <p className="text-xs font-black text-sky-700 mb-2">
            Way to climb, <span className="text-sky-950">{profile.username}</span>! 🧗
          </p>
        )}

        {/* Word Showcase */}
        <div className="bg-sky-50/80 border-2 border-white rounded-2xl p-4 my-3 text-center shadow-xs">
          <div className="text-3xl mb-1">{wordItem.emoji}</div>
          <div className="text-2xl sm:text-3xl font-black text-sky-950 tracking-widest uppercase">
            {wordItem.word}
          </div>
          <p className="text-xs text-sky-800/80 mt-1 italic font-bold">
            "{wordItem.clue}"
          </p>
          {wordItem.funFact && (
            <div className="mt-2.5 text-[11px] text-sky-900 bg-white rounded-xl p-2.5 border-2 border-sky-100 text-left flex items-start gap-1.5 shadow-xs">
              <span className="text-sm">💡</span>
              <span><strong className="font-black">Fun Fact:</strong> {wordItem.funFact}</span>
            </div>
          )}
        </div>

        {/* Challenge Progress Pip indicator inside modal */}
        <div className="bg-white/80 border-2 border-white rounded-2xl p-2.5 mb-3 flex items-center justify-between px-4 shadow-xs">
          <span className="text-xs font-black text-sky-900">
            Level {camp.level} Progress
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: challengesPerLevel }).map((_, idx) => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black border transition-all ${
                  idx < currentChallenge
                    ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-100 text-slate-400 border-slate-200'
                }`}
              >
                {idx < currentChallenge ? '✓' : idx + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Score & Flawless Rewards */}
        <div className="flex items-center justify-center gap-3 my-3">
          <div className="flex items-center gap-1.5 bg-amber-100/90 border-2 border-amber-300 text-amber-950 px-3 py-1.5 rounded-xl text-xs font-black shadow-xs">
            <Trophy className="w-4 h-4 text-amber-600" />
            <span>+{scoreGained} Points</span>
          </div>

          {isFlawless && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 bg-emerald-500 text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-md border-2 border-white"
            >
              <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span>Flawless Bonus!</span>
            </motion.div>
          )}
        </div>

        {/* Newly Unlocked Star Banner if earned on this word/trial */}
        {newStarUnlocked && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-3 my-3 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 rounded-2xl border-2 border-white shadow-lg text-amber-950 flex items-center gap-3 text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-white/40 backdrop-blur-xs flex items-center justify-center text-xl shrink-0 border border-white/60">
              {newStarUnlocked.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase font-black tracking-wider text-amber-900">
                ⭐ New Star Awarded!
              </div>
              <div className="text-xs font-black truncate">{newStarUnlocked.name}</div>
              <div className="text-[10px] font-bold text-amber-900/80 truncate">
                {newStarUnlocked.tagalogName}
              </div>
            </div>
          </motion.div>
        )}

        {/* Next step teaser */}
        {isLevelComplete && nextCamp ? (
          <div className="space-y-2 mb-4">
            <p className="text-xs text-sky-800/80 font-bold">
              Ascending to: <span className="text-sky-950 font-black">{nextCamp.name}</span> ({nextCamp.altitude}m • {nextCamp.wordLength} Letters)
            </p>
            {(() => {
              const currentDiff = camp.level >= 6 ? 'pro' : camp.level >= 3 ? 'amateur' : 'novice';
              const nextDiff = nextCamp.level >= 6 ? 'pro' : nextCamp.level >= 3 ? 'amateur' : 'novice';
              if (nextDiff !== currentDiff) {
                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="p-2 bg-gradient-to-r from-amber-100 via-orange-50 to-amber-100 rounded-xl border-2 border-amber-300 text-[11px] font-black text-amber-950 flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                    <span>
                      Altitude Escalation: Difficulty upgrades to {DIFFICULTY_DETAILS[nextDiff].label} {DIFFICULTY_DETAILS[nextDiff].icon}!
                    </span>
                  </motion.div>
                );
              }
              return null;
            })()}
          </div>
        ) : (
          <p className="text-xs text-sky-800/80 mb-4 font-bold">
            Next Word: <span className="text-sky-950 font-black">Challenge {currentChallenge + 1} of {challengesPerLevel}</span> ({camp.wordLength} Letters)
          </p>
        )}

        {/* Continue Button */}
        <motion.button
          type="button"
          id="btn-continue-level"
          onClick={onNext}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3.5 px-6 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-base shadow-[0_4px_0_#059669] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-400"
        >
          <span>{isLevelComplete ? 'Ascend to Next Level' : `Next Word (${currentChallenge + 1}/${challengesPerLevel})`}</span>
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </motion.div>
    </div>
  );
};
