import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Calendar, Trophy, Sparkles, Check, X, Award } from 'lucide-react';
import { DailyStreakInfo } from '../types';

interface DailyStreakModalProps {
  isOpen: boolean;
  onClose: () => void;
  streakInfo: DailyStreakInfo;
  bonusClaimedToday?: number;
}

const STREAK_MILESTONES = [
  { day: 1, points: 15, label: 'Day 1' },
  { day: 2, points: 30, label: 'Day 2' },
  { day: 3, points: 50, label: 'Day 3' },
  { day: 4, points: 75, label: 'Day 4' },
  { day: 5, points: 100, label: 'Day 5' },
  { day: 6, points: 135, label: 'Day 6' },
  { day: 7, points: 175, label: 'Day 7+ 👑' },
];

export const DailyStreakModal: React.FC<DailyStreakModalProps> = ({
  isOpen,
  onClose,
  streakInfo,
  bonusClaimedToday,
}) => {
  if (!isOpen) return null;

  const currentStreak = streakInfo.currentStreak || 1;
  const bestStreak = streakInfo.bestDailyStreak || currentStreak;

  return (
    <AnimatePresence>
      <div
        id="daily-streak-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-sky-950/65 backdrop-blur-md overflow-y-auto font-sans"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl border-4 border-white overflow-hidden relative"
        >
          {/* Header Banner */}
          <div className="bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 p-6 text-white text-center relative overflow-hidden">
            <button
              type="button"
              id="btn-close-daily-streak"
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              className="w-16 h-16 rounded-3xl bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-2 border-2 border-white/40 shadow-inner"
              animate={{ rotate: [-4, 4, -4], scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            >
              <Flame className="w-10 h-10 text-amber-200 fill-amber-300 drop-shadow-md" />
            </motion.div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {currentStreak} Day Streak! 🔥
            </h2>
            <p className="text-xs sm:text-sm text-amber-100 font-bold mt-1">
              Consecutive Climbing Expedition Reward
            </p>
          </div>

          {/* Body Content */}
          <div className="p-5 sm:p-6 space-y-4">
            {/* Today's Reward Box */}
            {bonusClaimedToday && bonusClaimedToday > 0 ? (
              <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3.5 flex items-center gap-3 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Sparkles className="w-5 h-5 fill-amber-300 text-amber-300" />
                </div>
                <div>
                  <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                    <span>Today's Bonus Claimed!</span>
                    <span className="bg-emerald-200 text-emerald-900 text-[10px] px-1.5 py-0.2 rounded-md font-bold">
                      +{bonusClaimedToday} pts
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800 font-semibold mt-0.5">
                    Added to your expedition score. Return tomorrow to grow your streak!
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
                <Flame className="w-6 h-6 text-amber-500 fill-amber-400 shrink-0" />
                <p className="text-xs text-amber-900 font-bold">
                  Play every day to keep your streak burning and claim higher score multipliers!
                </p>
              </div>
            )}

            {/* 7-Day Streak Calendar Progress */}
            <div>
              <div className="flex items-center justify-between text-xs font-black text-sky-950 mb-2">
                <span className="uppercase tracking-wider">7-Day Streak Calendar</span>
                <span className="text-sky-600">Best: {bestStreak} Days</span>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {STREAK_MILESTONES.map((m) => {
                  const isPastOrCurrent = currentStreak >= m.day;
                  const isCurrent = currentStreak === m.day;

                  return (
                    <div
                      key={m.day}
                      className={`p-2 rounded-xl flex flex-col items-center justify-between text-center border-2 transition-all ${
                        isCurrent
                          ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-md scale-105 ring-2 ring-amber-200'
                          : isPastOrCurrent
                          ? 'bg-emerald-500 border-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 border-slate-200 text-slate-400 opacity-60'
                      }`}
                    >
                      <span className="text-[9px] font-black">{m.label}</span>
                      <div className="my-1">
                        {isPastOrCurrent ? (
                          <Check className="w-3.5 h-3.5 stroke-[3] mx-auto" />
                        ) : (
                          <Flame className="w-3.5 h-3.5 mx-auto" />
                        )}
                      </div>
                      <span className="text-[9px] font-extrabold">+{m.points}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Career Streak Stats Card */}
            <div className="grid grid-cols-3 gap-2 bg-sky-50 border-2 border-sky-100 rounded-2xl p-3 text-center">
              <div>
                <div className="text-[9px] uppercase font-black text-sky-700">Active Streak</div>
                <div className="text-sm font-black text-sky-950 flex items-center justify-center gap-1">
                  <span>{currentStreak}</span>
                  <span className="text-xs">🔥</span>
                </div>
              </div>

              <div className="border-x border-sky-200">
                <div className="text-[9px] uppercase font-black text-sky-700">Best Streak</div>
                <div className="text-sm font-black text-sky-950 flex items-center justify-center gap-1">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  <span>{bestStreak}</span>
                </div>
              </div>

              <div>
                <div className="text-[9px] uppercase font-black text-sky-700">Days Played</div>
                <div className="text-sm font-black text-sky-950 flex items-center justify-center gap-1">
                  <Calendar className="w-3 h-3 text-sky-600" />
                  <span>{streakInfo.totalDaysPlayed || 1}</span>
                </div>
              </div>
            </div>

            {/* Action button */}
            <button
              type="button"
              id="btn-claim-continue-streak"
              onClick={onClose}
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 text-amber-950 rounded-2xl font-black text-base shadow-[0_4px_0_#d97706] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 cursor-pointer border-2 border-amber-300 transition-all"
            >
              <span>Keep Climbing! ⛰️</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
