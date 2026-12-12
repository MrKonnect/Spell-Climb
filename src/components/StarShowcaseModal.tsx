import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Star,
  Sparkles,
  Trophy,
  CheckCircle2,
  Lock,
  Flame,
  Award,
  Crown,
  Compass,
} from 'lucide-react';
import { StarAchievement, GameStats, UserProfile } from '../types';
import { getEnrichedStars, getRarityBadge } from '../utils/stars';

interface StarShowcaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  profile?: UserProfile;
  ownedStarIds?: string[];
  onSelectFavoriteStar?: (starId: string) => void;
}

export const StarShowcaseModal: React.FC<StarShowcaseModalProps> = ({
  isOpen,
  onClose,
  stats,
  profile,
  ownedStarIds = [],
  onSelectFavoriteStar,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeDetailStar, setActiveDetailStar] = useState<StarAchievement | null>(null);

  const stars = getEnrichedStars(stats, ownedStarIds);
  const unlockedCount = stars.filter((s) => s.unlocked).length;
  const totalCount = stars.length;
  const completionPercent = Math.round((unlockedCount / totalCount) * 100);

  const filteredStars = selectedCategory === 'all'
    ? stars
    : stars.filter((s) => s.category === selectedCategory);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-sky-950/70 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border-4 border-white overflow-hidden my-auto relative flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 p-5 sm:p-6 text-white relative">
            <button
              type="button"
              id="btn-close-star-showcase"
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 backdrop-blur-xs rounded-2xl border border-white/30 text-amber-100 shadow-inner">
                <Star className="w-8 h-8 fill-amber-300 text-amber-200 animate-pulse" />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <span>Star Constellation</span>
                  <span className="text-xs font-black uppercase px-2.5 py-0.5 bg-white/20 backdrop-blur-xs rounded-full border border-white/30 text-amber-100">
                    Mga Bituin ⭐
                  </span>
                </h2>
                <p className="text-amber-100 text-xs sm:text-sm font-medium mt-0.5">
                  Stars of honor earned through orthographic trials & mountain summits
                </p>
              </div>
            </div>

            {/* Overall Star Progress Bar */}
            <div className="mt-4 pt-3 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-amber-200">
                  Total Stars Owned:
                </span>
                <span className="text-base font-black text-white bg-black/20 px-3 py-0.5 rounded-full border border-white/20">
                  {unlockedCount} / {totalCount} ⭐ ({completionPercent}%)
                </span>
              </div>
              <div className="w-full sm:w-48 bg-black/25 h-2.5 rounded-full overflow-hidden border border-white/30">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPercent}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-yellow-300 via-amber-200 to-white"
                />
              </div>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="p-3 bg-amber-50/70 border-b border-amber-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'All Stars ⭐' },
              { id: 'trail', label: 'Trail 🏔️' },
              { id: 'mastery', label: 'Mastery 🌟' },
              { id: 'speed', label: 'Speed ⚡' },
              { id: 'summit', label: 'Summit 💎' },
              { id: 'vocabulary', label: 'Scholar 📚' },
              { id: 'resilience', label: 'Resilience 🛡️' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === tab.id
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Star Grid Content */}
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredStars.map((star) => {
                const rarityInfo = getRarityBadge(star.rarity);
                const isFavorite = profile?.favoriteStarId === star.id;
                const isSelected = activeDetailStar?.id === star.id;

                return (
                  <motion.div
                    key={star.id}
                    whileHover={{ scale: 1.015 }}
                    onClick={() => setActiveDetailStar(star)}
                    className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                      star.unlocked
                        ? isSelected
                          ? 'bg-amber-50/90 border-amber-400 shadow-md ring-2 ring-amber-300'
                          : 'bg-white hover:bg-amber-50/40 border-amber-200 shadow-xs'
                        : 'bg-slate-50/80 border-slate-200 opacity-75'
                    }`}
                  >
                    {/* Top Row */}
                    <div className="flex items-start gap-3">
                      {/* Star Icon Badge */}
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border-2 shadow-xs transition-transform ${
                          star.unlocked
                            ? `bg-gradient-to-br ${star.bgGradient} text-white border-white/50 ${rarityInfo.glowColor}`
                            : 'bg-slate-200 text-slate-400 border-slate-300'
                        }`}
                      >
                        {star.unlocked ? (
                          <motion.span
                            animate={{ rotate: [0, 5, -5, 0] }}
                            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                          >
                            {star.icon}
                          </motion.span>
                        ) : (
                          <Lock className="w-5 h-5 text-slate-400" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-md border ${rarityInfo.badgeColor}`}
                          >
                            {rarityInfo.label}
                          </span>
                          {isFavorite && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-amber-400 text-amber-950">
                              Equipped ✨
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-black text-slate-900 mt-1 truncate">
                          {star.name}
                        </h3>
                        <p className="text-[11px] font-bold text-amber-700 truncate">
                          {star.tagalogName}
                        </p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-600 font-medium mt-2 leading-relaxed line-clamp-2">
                      {star.description}
                    </p>

                    {/* Progress or Requirement */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100">
                      {star.unlocked ? (
                        <div className="flex items-center justify-between text-xs text-emerald-700 font-black">
                          <div className="flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Star Owned & Claimed</span>
                          </div>
                          {onSelectFavoriteStar && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectFavoriteStar(star.id);
                              }}
                              className={`text-[10px] font-black px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                                isFavorite
                                  ? 'bg-amber-400 text-amber-950 border-amber-500'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-100 hover:border-amber-300'
                              }`}
                            >
                              {isFavorite ? 'Equipped ⭐' : 'Equip as Favorite'}
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-black text-slate-500">
                            <span>Requirement: {star.requirement}</span>
                            <span>
                              {star.currentProgress} / {star.targetProgress}
                            </span>
                          </div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-500 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  (star.currentProgress / star.targetProgress) * 100
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Highlighted Detail Pill */}
            {activeDetailStar && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex items-start gap-3"
              >
                <div className="text-3xl">{activeDetailStar.icon}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-black text-amber-950">
                      {activeDetailStar.name} ({activeDetailStar.tagalogName})
                    </h4>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-200 text-amber-900 uppercase">
                      {activeDetailStar.rarity}
                    </span>
                  </div>
                  <p className="text-xs text-amber-900 font-medium mt-1">
                    {activeDetailStar.description}
                  </p>
                  <div className="text-xs font-bold text-amber-800 mt-1">
                    🎯 <strong>Trial Goal:</strong> {activeDetailStar.requirement}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <div className="text-xs text-slate-500 font-semibold">
              ⭐ Equip your favorite star to display on the World Leaderboard!
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-xl text-sm transition-all cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
