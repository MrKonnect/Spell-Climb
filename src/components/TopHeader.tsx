import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  RotateCcw,
  Flame,
  Trophy,
  Timer,
  Mountain,
  User,
  Calendar,
  Wind,
  Trees,
  Star,
  Package,
  Database,
} from 'lucide-react';
import { GameSettings, GameStats, DailyStreakInfo } from '../types';
import { DIFFICULTY_DETAILS } from '../utils/difficulty';
import { ProfileAvatar } from './ProfileAvatar';

interface TopHeaderProps {
  stats: GameStats;
  settings: GameSettings;
  timeLeft: number;
  maxTime: number;
  recentScorePopup: { points: number; label: string; id: number } | null;
  onToggleSound: () => void;
  onToggleSpeech: () => void;
  onToggleAmbient?: () => void;
  onNewGame: () => void;
  onToggleMountainMap?: () => void;
  onOpenProfile?: () => void;
  onOpenDailyStreak?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenStars?: () => void;
  onOpenStorage?: () => void;
  onOpenAuthModal?: () => void;
  storedWordsCount?: number;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  stats,
  settings,
  timeLeft,
  maxTime,
  recentScorePopup,
  onToggleSound,
  onToggleSpeech,
  onToggleAmbient,
  onNewGame,
  onToggleMountainMap,
  onOpenProfile,
  onOpenDailyStreak,
  onOpenLeaderboard,
  onOpenStars,
  onOpenStorage,
  onOpenAuthModal,
  storedWordsCount = 0,
}) => {
  const timerPercent = settings.timerMode ? Math.max(0, (timeLeft / maxTime) * 100) : 100;
  const isTimeRunningLow = settings.timerMode && timeLeft <= 5;
  const difficulty = settings.difficulty || 'novice';
  const difficultyInfo = DIFFICULTY_DETAILS[difficulty];
  const dailyStreakCount = stats.dailyStreak?.currentStreak || 1;

  return (
    <header className="w-full bg-white/65 backdrop-blur-md border-b-2 border-white/80 sticky top-0 z-30 px-2.5 sm:px-6 py-2 shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Brand & Mountain Logo + Player Profile Trigger */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-sky-400 via-teal-400 to-amber-300 flex items-center justify-center text-white shadow-md border-2 border-white shrink-0">
            <span className="text-xl">🧗‍♂️</span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-black text-sky-950 tracking-tight leading-tight">
                Spell Climb
              </h1>

              {/* Clickable Difficulty Badge */}
              <button
                type="button"
                id="btn-header-difficulty-badge"
                onClick={onOpenProfile}
                className={`${difficultyInfo.badgeColor} text-[10px] font-black px-2 py-0.5 rounded-full border shadow-2xs flex items-center gap-1 cursor-pointer transition-transform hover:scale-105`}
                title="Change Difficulty or Profile"
              >
                <span>{difficultyInfo.icon}</span>
                <span className="uppercase">{difficultyInfo.name}</span>
              </button>
            </div>

            {/* Profile trigger button */}
            {onOpenProfile && (
              <button
                type="button"
                id="btn-header-profile-trigger"
                onClick={onOpenProfile}
                className="flex items-center gap-1 text-[11px] font-extrabold text-sky-800 hover:text-sky-950 transition-colors cursor-pointer group mt-0.5"
              >
                <ProfileAvatar
                  profile={settings.profile}
                  fallbackClimber={settings.climber}
                  size="xs"
                  className="group-hover:ring-2 group-hover:ring-sky-400 transition-all"
                />
                <span className="text-xs select-none" title={settings.profile?.countryName || 'Nigeria'}>
                  {settings.profile?.countryFlag || '🇳🇬'}
                </span>
                <span className="truncate max-w-[85px] sm:max-w-[110px]">
                  {settings.profile?.username || 'Trailblazer'}
                </span>
                <span className="text-[9px] text-sky-600 bg-sky-100 px-1 rounded-sm font-bold">
                  Edit
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Center: Score, Daily Streak & In-Game Word Streak Stats */}
        <div className="flex items-center gap-1.5 sm:gap-2 relative">
          {/* Score Box */}
          <div className="bg-white/90 border-2 border-white rounded-2xl px-2.5 sm:px-3 py-1 flex items-center gap-1.5 sm:gap-2 shadow-xs relative">
            <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
            <div>
              <div className="text-[9px] uppercase font-black text-sky-600">Score</div>
              <div className="text-xs sm:text-base font-black text-sky-950 leading-tight">
                {stats.score}
              </div>
            </div>

            {/* Floating animated points popup */}
            <AnimatePresence>
              {recentScorePopup && (
                <motion.div
                  key={recentScorePopup.id}
                  initial={{ opacity: 0, y: 10, scale: 0.7 }}
                  animate={{ opacity: 1, y: -24, scale: 1.1 }}
                  exit={{ opacity: 0, y: -36, scale: 0.8 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="absolute -top-3 right-0 bg-emerald-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-lg border-2 border-white pointer-events-none whitespace-nowrap z-40"
                >
                  +{recentScorePopup.points} {recentScorePopup.label}!
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Persistent Daily Streak Badge */}
          {onOpenDailyStreak && (
            <button
              type="button"
              id="btn-header-daily-streak"
              onClick={onOpenDailyStreak}
              className="bg-orange-100/90 hover:bg-orange-200/90 border-2 border-orange-300 text-orange-950 rounded-2xl px-2 sm:px-2.5 py-1 flex items-center gap-1 shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              title="Daily Streak Bonus & Rewards"
            >
              <Flame className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-orange-600 fill-orange-400" />
              <div>
                <div className="text-[8px] sm:text-[9px] uppercase font-black text-orange-800">
                  Daily
                </div>
                <div className="text-[11px] sm:text-xs font-black leading-tight">
                  {dailyStreakCount}d 🔥
                </div>
              </div>
            </button>
          )}

          {/* In-Game Word Streak Flame */}
          {stats.currentStreak > 0 && (
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-amber-100/90 border-2 border-amber-300 text-amber-950 rounded-2xl px-2 sm:px-2.5 py-1 hidden xs:flex items-center gap-1 shadow-xs"
            >
              <Flame className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-amber-500 fill-amber-400 animate-bounce" />
              <div>
                <div className="text-[8px] sm:text-[9px] uppercase font-black text-amber-800">Words</div>
                <div className="text-[11px] sm:text-xs font-black leading-tight">
                  {stats.currentStreak}x
                </div>
              </div>
            </motion.div>
          )}

          {/* Timer Display (if active) */}
          {settings.timerMode && (
            <div
              className={`rounded-2xl px-2 sm:px-2.5 py-1 flex items-center gap-1 border-2 shadow-xs transition-colors ${
                isTimeRunningLow
                  ? 'bg-rose-100 border-rose-300 text-rose-800 animate-pulse'
                  : 'bg-sky-100 border-sky-300 text-sky-900'
              }`}
            >
              <Timer className={`w-3.5 sm:w-4 h-3.5 sm:h-4 ${isTimeRunningLow ? 'text-rose-600 animate-spin' : 'text-sky-600'}`} />
              <div>
                <div className="text-[8px] sm:text-[9px] uppercase font-black">Time</div>
                <div className="text-[11px] sm:text-xs font-black leading-tight">
                  {timeLeft}s
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Controls & Map Button */}
        <div className="flex items-center gap-1 sm:gap-2">
          {onOpenAuthModal && (
            <button
              type="button"
              id="btn-header-auth-db"
              onClick={onOpenAuthModal}
              className={`p-1.5 sm:p-2 rounded-xl border-2 shadow-[0_3px_0_#059669] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center gap-1 ${
                settings.profile?.phoneNumber
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-white border-emerald-400'
                  : 'bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-200 shadow-[0_3px_0_#a7f3d0]'
              }`}
              title={
                settings.profile?.phoneNumber
                  ? `Cloud Database: Synced as ${settings.profile.phoneNumber}`
                  : 'Gamer Cloud Database: Sign up or query by phone & name'
              }
            >
              <Database className="w-4 h-4 text-amber-300" />
              <span className="text-[10px] font-black hidden lg:inline">
                {settings.profile?.phoneNumber ? 'Cloud DB ✓' : 'Cloud DB'}
              </span>
            </button>
          )}

          {onOpenProfile && (
            <button
              type="button"
              id="btn-header-profile"
              onClick={onOpenProfile}
              className="p-1.5 sm:p-2 rounded-xl bg-white hover:bg-slate-50 text-sky-900 border-2 border-sky-200 shadow-[0_3px_0_#bae6fd] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              title="Player Profile & Settings"
            >
              <User className="w-4 h-4 text-sky-700" />
            </button>
          )}

          {/* Star Achievements Showcase Button */}
          {onOpenStars && (
            <button
              type="button"
              id="btn-header-stars"
              onClick={onOpenStars}
              className="p-1.5 sm:p-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-amber-950 border-2 border-yellow-300 shadow-[0_3px_0_#ca8a04] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center gap-1 font-black"
              title="Star Constellation & Trial Achievements"
            >
              <Star className="w-4 h-4 fill-amber-950/30 text-amber-950 animate-pulse" />
              <span className="text-[10px] font-black hidden xl:inline">Stars</span>
            </button>
          )}

          {onOpenLeaderboard && (
            <button
              type="button"
              id="btn-header-leaderboard"
              onClick={onOpenLeaderboard}
              className="p-1.5 sm:p-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 border-2 border-amber-300 shadow-[0_3px_0_#d97706] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center gap-1 font-black"
              title="World Expedition Leadership Board"
            >
              <Trophy className="w-4 h-4 fill-amber-950/20 text-amber-950" />
              <span className="text-[10px] font-black hidden lg:inline">World Rank</span>
            </button>
          )}

          {/* Set Aside Storage Button */}
          {onOpenStorage && (
            <button
              type="button"
              id="btn-header-storage"
              onClick={onOpenStorage}
              className="p-1.5 sm:p-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white border-2 border-amber-400 shadow-[0_3px_0_#b45309] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer flex items-center gap-1 font-black"
              title="Set Aside Storage: Banked Words Not Needed to Pass Level"
            >
              <Package className="w-4 h-4 text-white" />
              <span className="text-[10px] font-black hidden xl:inline">Storage</span>
              {storedWordsCount > 0 && (
                <span className="bg-white text-amber-950 text-[10px] font-black px-1.5 py-0.2 rounded-full leading-none">
                  {storedWordsCount}
                </span>
              )}
            </button>
          )}

          {onToggleMountainMap && (
            <button
              type="button"
              id="btn-toggle-map"
              onClick={onToggleMountainMap}
              className="lg:hidden p-1.5 sm:p-2 rounded-xl bg-white hover:bg-sky-50 text-sky-900 border-2 border-sky-200 shadow-[0_3px_0_#bae6fd] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              title="View Mountain Trail"
            >
              <Mountain className="w-4 h-4 text-sky-600" />
            </button>
          )}

          <button
            type="button"
            id="btn-toggle-sound"
            onClick={onToggleSound}
            className={`p-1.5 sm:p-2 rounded-xl border-2 transition-all cursor-pointer ${
              settings.soundEnabled
                ? 'bg-white hover:bg-slate-50 text-sky-900 border-white shadow-[0_3px_0_#bae6fd] active:translate-y-0.5 active:shadow-none'
                : 'bg-rose-50 text-rose-600 border-rose-200'
            }`}
            title={settings.soundEnabled ? 'Mute Sound Effects' : 'Unmute Sound Effects'}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-sky-700" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Ambient Mountain Atmosphere Sound Toggle */}
          {onToggleAmbient && (
            <button
              type="button"
              id="btn-toggle-ambient"
              onClick={onToggleAmbient}
              className={`p-1.5 sm:p-2 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-1 ${
                settings.ambientSoundEnabled
                  ? settings.ambientSoundType === 'wind'
                    ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-300 shadow-[0_3px_0_#a5b4fc] active:translate-y-0.5 active:shadow-none'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300 shadow-[0_3px_0_#6ee7b7] active:translate-y-0.5 active:shadow-none'
                  : 'bg-white/60 hover:bg-white text-slate-400 border-white/60'
              }`}
              title={
                settings.ambientSoundEnabled
                  ? `Atmospheric Ambient: ${settings.ambientSoundType === 'wind' ? 'Mountain Wind 💨' : 'Alpine Nature 🌲'} (Click to toggle)`
                  : 'Atmospheric Ambient: OFF (Click to enable mountain wind/nature sounds)'
              }
            >
              {settings.ambientSoundEnabled ? (
                settings.ambientSoundType === 'wind' ? (
                  <Wind className="w-4 h-4 text-indigo-600 animate-pulse" />
                ) : (
                  <Trees className="w-4 h-4 text-emerald-600 animate-pulse" />
                )
              ) : (
                <Wind className="w-4 h-4 text-slate-400 opacity-60" />
              )}
              <span className="text-[10px] font-black hidden sm:inline">
                {settings.ambientSoundEnabled
                  ? settings.ambientSoundType === 'wind'
                    ? 'Wind 💨'
                    : 'Nature 🌲'
                  : 'Amb (OFF)'}
              </span>
            </button>
          )}

          <button
            type="button"
            id="btn-toggle-speech"
            onClick={onToggleSpeech}
            className={`p-1.5 sm:p-2 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-1 ${
              settings.speechEnabled
                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300 shadow-[0_3px_0_#6ee7b7] active:translate-y-0.5 active:shadow-none'
                : 'bg-white/60 hover:bg-white text-slate-400 border-white/60'
            }`}
            title={
              settings.speechEnabled
                ? 'Tagalog Speech: ON (Click to Disable)'
                : 'Tagalog Speech: OFF (Click to Enable Pronunciation)'
            }
          >
            {settings.speechEnabled ? (
              <Mic className="w-4 h-4 text-emerald-600 animate-pulse" />
            ) : (
              <MicOff className="w-4 h-4 text-slate-400" />
            )}
            <span className="text-[10px] font-black hidden md:inline">
              {settings.speechEnabled ? 'TL 🇵🇭' : 'TL (OFF)'}
            </span>
          </button>

          <button
            type="button"
            id="btn-new-game-header"
            onClick={onNewGame}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-rose-500 hover:bg-rose-400 text-white border-2 border-rose-400 rounded-xl text-xs font-black transition-all shadow-[0_3px_0_#be123c] active:translate-y-0.5 active:shadow-none cursor-pointer"
            title="Start from Level 1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Restart</span>
          </button>
        </div>
      </div>

      {/* Progress Bar for Time Attack if enabled */}
      {settings.timerMode && (
        <div className="w-full bg-white/60 h-2 mt-1.5 rounded-full overflow-hidden border border-white">
          <motion.div
            className={`h-full ${
              timeLeft <= 5 ? 'bg-rose-500' : timeLeft <= 10 ? 'bg-amber-400' : 'bg-emerald-500'
            }`}
            animate={{ width: `${timerPercent}%` }}
            transition={{ ease: 'linear', duration: 0.2 }}
          />
        </div>
      )}
    </header>
  );
};
