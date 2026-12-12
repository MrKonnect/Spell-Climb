import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  Globe,
  Flame,
  Star,
  Search,
  X,
  Sparkles,
  Mountain,
  ChevronRight,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import {
  LeaderboardEntry,
  DifficultyMode,
  GameStats,
  UserProfile,
  ClimberCharacter,
} from '../types';
import { COUNTRIES_LIST, getStoredLeaderboard, saveLeaderboard } from '../data/leaderboard';
import { ClimberAvatar } from './ClimberAvatar';
import { ProfileAvatar } from './ProfileAvatar';
import { ProgressOverTimeChart } from './ProgressOverTimeChart';
import {
  GameplaySessionRecord,
  getStoredSessions,
  syncCurrentSessionRecord,
} from '../utils/sessionTracker';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  profile: UserProfile;
  climber: ClimberCharacter;
  difficulty: DifficultyMode;
  onUpdateProfileCountry?: (countryCode: string, countryName: string, countryFlag: string) => void;
}

type TimeframeOption = 'all_time' | 'weekly' | 'today';

const LIVE_ACTIVITIES = [
  '🇵🇭 Maria Santos reached the 6,000m Summit! • 7,950 pts',
  '🇳🇵 Tenzing Sherpa set a new Pro Expedition record • 8,420 pts',
  '🇯🇵 Kenji Takahashi completed a 14-word flawless streak!',
  '🇨🇭 Elias Meier scaled Camp IV: Death Zone in 5m 10s',
  '🇺🇸 Maya Rodriguez unlocked the Denali Trailblazer badge',
  '🇳🇴 Astrid Lind reached Camp IV with zero wrong attempts',
  '🇧🇷 Lucas Silva joined the World Ascent from South America',
  '🇰🇪 Amara Kimani completed the Amateur Ridge Challenge',
];

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  stats,
  profile,
  climber,
  difficulty,
  onUpdateProfileCountry,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(() => getStoredLeaderboard());
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'progress_chart'>('leaderboard');
  const [sessions, setSessions] = useState<GameplaySessionRecord[]>(() => getStoredSessions());
  const [timeframe, setTimeframe] = useState<TimeframeOption>('all_time');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyMode | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(
    profile.countryCode || 'NG'
  );

  // Sync player current run into sessions whenever modal opens or stats change
  useEffect(() => {
    if (isOpen) {
      const updated = syncCurrentSessionRecord(stats, difficulty);
      setSessions(updated);
    }
  }, [isOpen, stats, difficulty]);

  // Sync selected country with profile
  useEffect(() => {
    if (profile.countryCode) {
      setSelectedCountryCode(profile.countryCode);
    }
  }, [profile.countryCode]);

  // Current active user country object
  const currentCountry = useMemo(() => {
    return (
      COUNTRIES_LIST.find((c) => c.code === selectedCountryCode) || {
        code: 'NG',
        name: 'Nigeria',
        flag: '🇳🇬',
      }
    );
  }, [selectedCountryCode]);

  // Determine current player best score to display on world stage
  const effectivePlayerScore = Math.max(stats.score, stats.highScore || 0);

  // Highest camp string for current player
  const playerCampString = useMemo(() => {
    if (stats.currentLevel >= 9) return 'Summit Peak (6,000m)';
    if (stats.currentLevel >= 8) return 'Camp IV: Death Zone';
    if (stats.currentLevel >= 6) return 'Camp III: Lhotse Face';
    if (stats.currentLevel >= 4) return 'Camp II: Western Cwm';
    if (stats.currentLevel >= 2) return 'Camp I: Icefall';
    return 'Base Camp (1,000m)';
  }, [stats.currentLevel]);

  // Handle syncing / submitting user's expedition score to the global board
  const handleSyncExpeditionScore = () => {
    const currentList = getStoredLeaderboard();
    const existingIndex = currentList.findIndex((e) => e.isCurrentUser || e.id === 'current-user-entry');

    const newPlayerEntry: LeaderboardEntry = {
      id: 'current-user-entry',
      username: profile.username || 'You (Trailblazer)',
      country: currentCountry,
      climber: climber,
      avatarUrl: profile.avatarUrl,
      score: effectivePlayerScore,
      highestCamp: playerCampString,
      difficulty: difficulty,
      streak: stats.bestStreak || stats.currentStreak || 1,
      flawlessCount: stats.flawlessLevels || 1,
      timeSeconds: stats.totalTimeSeconds || 300,
      date: new Date().toISOString().split('T')[0],
      badge: profile.climberTitle || 'Peak Master 🌟',
      isCurrentUser: true,
    };

    let updatedList: LeaderboardEntry[];
    if (existingIndex >= 0) {
      updatedList = [...currentList];
      // Only upgrade if higher score or update details
      updatedList[existingIndex] = {
        ...newPlayerEntry,
        score: Math.max(newPlayerEntry.score, updatedList[existingIndex].score),
      };
    } else {
      updatedList = [newPlayerEntry, ...currentList];
    }

    saveLeaderboard(updatedList);
    setEntries(updatedList);
    setSyncFeedback('Your expedition score has been synced to the World Board! 🌍✨');
    setTimeout(() => setSyncFeedback(null), 3500);

    if (onUpdateProfileCountry) {
      onUpdateProfileCountry(currentCountry.code, currentCountry.name, currentCountry.flag);
    }
  };

  // Merge and sort world leaderboard entries
  const processedEntries = useMemo(() => {
    // Check if player is already included in entries
    let list = [...entries];
    const hasPlayer = list.some((e) => e.isCurrentUser);

    if (!hasPlayer && effectivePlayerScore > 0) {
      const playerEntry: LeaderboardEntry = {
        id: 'current-user-entry',
        username: profile.username ? `${profile.username} (You)` : 'You (Trailblazer)',
        country: currentCountry,
        climber: climber,
        avatarUrl: profile.avatarUrl,
        score: effectivePlayerScore,
        highestCamp: playerCampString,
        difficulty: difficulty,
        streak: stats.bestStreak || stats.currentStreak || 1,
        flawlessCount: stats.flawlessLevels || 1,
        timeSeconds: stats.totalTimeSeconds || 300,
        date: new Date().toISOString().split('T')[0],
        badge: profile.climberTitle || 'Rising Mountaineer 🧗',
        isCurrentUser: true,
      };
      list.push(playerEntry);
    } else if (hasPlayer) {
      // update player details dynamically
      list = list.map((e) => {
        if (e.isCurrentUser) {
          return {
            ...e,
            username: profile.username ? `${profile.username} (You)` : 'You (Trailblazer)',
            country: currentCountry,
            climber: climber,
            avatarUrl: profile.avatarUrl,
            score: Math.max(e.score, effectivePlayerScore),
            highestCamp: playerCampString,
            difficulty: difficulty,
            streak: Math.max(e.streak, stats.bestStreak, stats.currentStreak),
            flawlessCount: Math.max(e.flawlessCount, stats.flawlessLevels),
          };
        }
        return e;
      });
    }

    // Filter by difficulty
    if (difficultyFilter !== 'all') {
      list = list.filter((e) => e.difficulty === difficultyFilter || e.isCurrentUser);
    }

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.username.toLowerCase().includes(q) ||
          e.country.name.toLowerCase().includes(q) ||
          e.highestCamp.toLowerCase().includes(q)
      );
    }

    // Timeframe variations (adjust score slightly for weekly/today simulation)
    const adjusted = list.map((e) => {
      if (timeframe === 'weekly') {
        return {
          ...e,
          score: e.isCurrentUser ? e.score : Math.round(e.score * 0.88),
        };
      }
      if (timeframe === 'today') {
        return {
          ...e,
          score: e.isCurrentUser ? e.score : Math.round(e.score * 0.72),
        };
      }
      return e;
    });

    // Sort descending by score
    adjusted.sort((a, b) => b.score - a.score);

    // Assign ranks
    return adjusted.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));
  }, [
    entries,
    effectivePlayerScore,
    profile,
    currentCountry,
    climber,
    playerCampString,
    difficulty,
    stats,
    difficultyFilter,
    searchQuery,
    timeframe,
  ]);

  // Find player's rank in current processed list
  const playerRankEntry = useMemo(() => {
    return processedEntries.find((e) => e.isCurrentUser);
  }, [processedEntries]);

  // Top 3 Podium entries
  const topThree = useMemo(() => {
    return processedEntries.slice(0, 3);
  }, [processedEntries]);

  // Ranks 4 and beyond
  const remainingEntries = useMemo(() => {
    return processedEntries.slice(3);
  }, [processedEntries]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="world-leaderboard-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-sky-950/75 backdrop-blur-md overflow-y-auto font-sans"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 25 }}
          className="w-full max-w-3xl bg-slate-50 rounded-3xl shadow-2xl border-4 border-white overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-sky-700 via-indigo-700 to-sky-900 p-4 sm:p-6 text-white relative overflow-hidden shrink-0">
            {/* Background Decorative Rings */}
            <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute left-1/3 -bottom-10 w-32 h-32 rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

            <button
              type="button"
              id="btn-close-leaderboard"
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer z-10"
              title="Close Leaderboard"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center font-black shadow-[0_4px_0_#b45309] border-2 border-white shrink-0">
                <Trophy className="w-7 h-7 sm:w-8 sm:h-8 fill-amber-950/20" />
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
                  <Globe className="w-3.5 h-3.5 animate-spin-slow" />
                  <span>Global Summit League</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                  World Leadership Board
                </h2>
                <p className="text-xs text-sky-200 font-semibold mt-0.5">
                  Mountaineers competing from around the world to conquer the spelling peaks
                </p>
              </div>
            </div>

            {/* Live Climber Activity Ticker */}
            <div className="mt-3.5 bg-white/15 backdrop-blur-xs rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs border border-white/20 overflow-hidden">
              <div className="flex items-center gap-1 text-amber-300 font-black shrink-0 text-[10px] uppercase tracking-wider bg-black/20 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Live
              </div>
              <div className="truncate text-white font-medium text-[11px] sm:text-xs">
                {LIVE_ACTIVITIES[Math.floor(Date.now() / 6000) % LIVE_ACTIVITIES.length]}
              </div>
            </div>
          </div>

          {/* Sync Feedback Toast */}
          <AnimatePresence>
            {syncFeedback && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-emerald-500 text-white px-4 py-2 text-xs font-black flex items-center justify-center gap-2 shrink-0 border-b border-emerald-600 shadow-inner"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{syncFeedback}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Primary View Switcher: World Standings vs. Progress Over Time Chart */}
          <div className="flex border-b-2 border-slate-200 bg-slate-100 p-1.5 gap-2 shrink-0">
            <button
              type="button"
              id="tab-view-leaderboard"
              onClick={() => setActiveTab('leaderboard')}
              className={`flex-1 py-2 px-3 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'leaderboard'
                  ? 'bg-white text-sky-950 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="w-4 h-4 text-sky-600" />
              <span>World Climber Standings</span>
            </button>
            <button
              type="button"
              id="tab-view-progress-chart"
              onClick={() => setActiveTab('progress_chart')}
              className={`flex-1 py-2 px-3 rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'progress_chart'
                  ? 'bg-amber-400 text-amber-950 shadow-sm border border-amber-300'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-amber-900" />
              <span>Progress Over Time</span>
              <span className="text-[10px] bg-amber-500/30 text-amber-950 px-1.5 py-0.2 rounded-full font-black">
                Chart 📈
              </span>
            </button>
          </div>

          {/* Filter & Controls Bar (Active in World Standings view) */}
          {activeTab === 'leaderboard' && (
            <div className="p-3 sm:p-4 bg-white border-b-2 border-slate-200 shrink-0 space-y-3">
              {/* Top row: Timeframe Tabs & Difficulty Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* Timeframe Buttons */}
                <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-black">
                  <button
                    type="button"
                    id="tab-timeframe-all-time"
                    onClick={() => setTimeframe('all_time')}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      timeframe === 'all_time'
                        ? 'bg-white text-sky-950 shadow-xs border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    All-Time Summits 👑
                  </button>
                  <button
                    type="button"
                    id="tab-timeframe-weekly"
                    onClick={() => setTimeframe('weekly')}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      timeframe === 'weekly'
                        ? 'bg-white text-sky-950 shadow-xs border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Weekly 🏔️
                  </button>
                  <button
                    type="button"
                    id="tab-timeframe-today"
                    onClick={() => setTimeframe('today')}
                    className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                      timeframe === 'today'
                        ? 'bg-white text-sky-950 shadow-xs border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Today ⚡
                  </button>
                </div>

                {/* Difficulty Dropdown / Pills */}
                <div className="flex items-center gap-1 text-xs font-black">
                  <span className="text-slate-400 text-[11px] uppercase mr-1 hidden sm:inline">Difficulty:</span>
                  {(['all', 'novice', 'amateur', 'pro'] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficultyFilter(diff)}
                      className={`px-2.5 py-1 rounded-xl border transition-all cursor-pointer capitalize ${
                        difficultyFilter === diff
                          ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      {diff === 'all' ? 'All' : diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Row: Search & Country Picker */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    id="input-leaderboard-search"
                    placeholder="Search climber name or country..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Player Country Selector */}
                <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-xl">
                  <span className="text-[11px] font-bold text-amber-900">Your Flag:</span>
                  <select
                    id="select-player-country"
                    value={selectedCountryCode}
                    onChange={(e) => {
                      setSelectedCountryCode(e.target.value);
                      const sel = COUNTRIES_LIST.find((c) => c.code === e.target.value);
                      if (sel && onUpdateProfileCountry) {
                        onUpdateProfileCountry(sel.code, sel.name, sel.flag);
                      }
                    }}
                    className="bg-transparent text-xs font-black text-amber-950 cursor-pointer focus:outline-none"
                  >
                    {COUNTRIES_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Scrollable Modal Content Area */}
          <div className="p-3 sm:p-5 overflow-y-auto flex-1 space-y-4">
            {/* View 1: Progress Over Time Recharts Visualization */}
            {activeTab === 'progress_chart' ? (
              <ProgressOverTimeChart
                sessions={sessions}
                stats={stats}
                difficulty={difficulty}
              />
            ) : (
              <>
                {/* Top 3 Podiums (Shown when not filtering search) */}
            {!searchQuery && topThree.length >= 3 && (
              <div className="bg-gradient-to-b from-sky-50 to-indigo-50/40 p-4 rounded-3xl border-2 border-sky-100 shadow-inner">
                <div className="text-center text-xs font-black uppercase tracking-wider text-sky-900 mb-3 flex items-center justify-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Grand Summit Podium</span>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-3 items-end pt-2">
                  {/* Rank 2 - Silver */}
                  {topThree[1] && (
                    <div
                      className={`flex flex-col items-center text-center p-2.5 sm:p-3 rounded-2xl border-2 relative transition-transform hover:scale-[1.02] ${
                        topThree[1].isCurrentUser
                          ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-300'
                          : 'bg-white border-slate-200 shadow-xs'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-full bg-slate-300 text-slate-800 flex items-center justify-center text-xs font-black mb-1.5 shadow-xs">
                        2
                      </div>
                      <div className="relative mb-1">
                        <ClimberAvatar character={topThree[1].climber} mood="happy" size="md" />
                        <span className="absolute -bottom-1 -right-1 text-sm">{topThree[1].country.flag}</span>
                      </div>
                      <div className="text-xs font-black text-sky-950 truncate max-w-full">
                        {topThree[1].username}
                      </div>
                      <div className="text-[10px] text-sky-700 font-bold">{topThree[1].country.name}</div>
                      <div className="text-xs sm:text-sm font-black text-sky-900 mt-1 bg-slate-100 px-2 py-0.5 rounded-lg">
                        {topThree[1].score.toLocaleString()} pts
                      </div>
                    </div>
                  )}

                  {/* Rank 1 - Gold Champion */}
                  {topThree[0] && (
                    <div
                      className={`flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl border-2 relative -mt-3 shadow-md transition-transform hover:scale-[1.03] ${
                        topThree[0].isCurrentUser
                          ? 'bg-amber-200 border-amber-500 ring-4 ring-amber-300'
                          : 'bg-gradient-to-b from-amber-50 to-amber-100/90 border-amber-300'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center text-xs font-black mb-1.5 shadow-sm border border-white">
                        👑 1
                      </div>
                      <div className="relative mb-1">
                        <ClimberAvatar character={topThree[0].climber} mood="celebrating" size="lg" />
                        <span className="absolute -bottom-1 -right-1 text-base">{topThree[0].country.flag}</span>
                      </div>
                      <div className="text-xs sm:text-sm font-black text-amber-950 truncate max-w-full">
                        {topThree[0].username}
                      </div>
                      <div className="text-[10px] text-amber-800 font-extrabold">{topThree[0].country.name}</div>
                      <div className="text-sm sm:text-base font-black text-amber-900 mt-1 bg-amber-300/80 px-2.5 py-0.5 rounded-lg shadow-xs">
                        {topThree[0].score.toLocaleString()} pts
                      </div>
                    </div>
                  )}

                  {/* Rank 3 - Bronze */}
                  {topThree[2] && (
                    <div
                      className={`flex flex-col items-center text-center p-2.5 sm:p-3 rounded-2xl border-2 relative transition-transform hover:scale-[1.02] ${
                        topThree[2].isCurrentUser
                          ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-300'
                          : 'bg-white border-amber-200 shadow-xs'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-black mb-1.5 shadow-xs">
                        3
                      </div>
                      <div className="relative mb-1">
                        <ClimberAvatar character={topThree[2].climber} mood="happy" size="md" />
                        <span className="absolute -bottom-1 -right-1 text-sm">{topThree[2].country.flag}</span>
                      </div>
                      <div className="text-xs font-black text-sky-950 truncate max-w-full">
                        {topThree[2].username}
                      </div>
                      <div className="text-[10px] text-sky-700 font-bold">{topThree[2].country.name}</div>
                      <div className="text-xs sm:text-sm font-black text-sky-900 mt-1 bg-slate-100 px-2 py-0.5 rounded-lg">
                        {topThree[2].score.toLocaleString()} pts
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Ranked List Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-slate-500 px-2">
                <span>World Climber Standings ({processedEntries.length})</span>
                <span>Altitude / Score</span>
              </div>

              {processedEntries.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-slate-400 font-bold border-2 border-dashed border-slate-200">
                  No mountaineers found matching your search.
                </div>
              ) : (
                processedEntries.map((entry) => {
                  const isTop3 = entry.rank && entry.rank <= 3;
                  const isPlayer = entry.isCurrentUser;

                  return (
                    <div
                      key={entry.id}
                      className={`p-2.5 sm:p-3 rounded-2xl border-2 flex items-center justify-between gap-2.5 transition-all ${
                        isPlayer
                          ? 'bg-amber-100/90 border-amber-400 shadow-md ring-2 ring-amber-300'
                          : isTop3
                          ? 'bg-white border-amber-200 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-sky-300 shadow-2xs'
                      }`}
                    >
                      {/* Left side: Rank + Flag + Avatar + Name */}
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        {/* Rank Badge */}
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                            entry.rank === 1
                              ? 'bg-amber-400 text-amber-950 font-black shadow-xs'
                              : entry.rank === 2
                              ? 'bg-slate-200 text-slate-800'
                              : entry.rank === 3
                              ? 'bg-amber-600 text-white'
                              : isPlayer
                              ? 'bg-amber-500 text-white font-black'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                        </div>

                        {/* Country Flag */}
                        <span className="text-xl sm:text-2xl select-none shrink-0" title={entry.country.name}>
                          {entry.country.flag}
                        </span>

                        {/* Avatar */}
                        <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 relative">
                          <ClimberAvatar character={entry.climber} mood={isPlayer ? 'celebrating' : 'happy'} size="sm" />
                        </div>

                        {/* Name & Subtitles */}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-sm font-black text-sky-950 truncate">
                              {entry.username}
                            </span>
                            {isPlayer && (
                              <span className="bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-md">
                                YOU
                              </span>
                            )}
                            {entry.badge && (
                              <span className="text-[10px] text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.2 rounded-md font-bold hidden sm:inline">
                                {entry.badge}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold mt-0.5">
                            <span>{entry.country.name}</span>
                            <span>•</span>
                            <span className="capitalize text-sky-700 font-extrabold">{entry.difficulty}</span>
                            {entry.streak > 0 && (
                              <>
                                <span>•</span>
                                <span className="text-amber-600 font-black">{entry.streak}x streak 🔥</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right side: Camp & Score */}
                      <div className="text-right shrink-0">
                        <div className="text-sm sm:text-base font-black text-sky-950">
                          {entry.score.toLocaleString()} <span className="text-xs text-sky-600 font-bold">pts</span>
                        </div>
                        <div className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg mt-0.5 inline-block">
                          {entry.highestCamp}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>

      {/* Sticky Player Global Standing Banner & Sync Action */}
      <div className="p-3 sm:p-4 bg-sky-900 text-white border-t-2 border-white/20 shrink-0 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center font-black text-sm shrink-0 shadow-xs border border-white">
            {playerRankEntry?.rank ? `#${playerRankEntry.rank}` : '#--'}
          </div>

          <div>
            <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
              <span>Your Global Standing</span>
              <span className="text-white font-normal">•</span>
              <span className="text-white font-bold">{currentCountry.flag} {currentCountry.name}</span>
            </div>
            <div className="text-sm font-black text-white flex items-center gap-2">
              <span>Score: {effectivePlayerScore.toLocaleString()} pts</span>
              <span className="text-xs text-sky-300 font-semibold">({playerCampString})</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {activeTab === 'leaderboard' ? (
            <button
              type="button"
              id="btn-switch-to-progress"
              onClick={() => setActiveTab('progress_chart')}
              className="py-2 px-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 rounded-xl font-black text-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>View Trend Chart 📈</span>
            </button>
          ) : (
            <button
              type="button"
              id="btn-switch-to-leaderboard"
              onClick={() => setActiveTab('leaderboard')}
              className="py-2 px-3 bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 rounded-xl font-black text-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>View World Board 👑</span>
            </button>
          )}

          <motion.button
            type="button"
            id="btn-sync-global-score"
            onClick={handleSyncExpeditionScore}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="py-2.5 px-3.5 bg-amber-400 hover:bg-amber-300 text-amber-950 rounded-xl font-black text-xs shadow-[0_3px_0_#b45309] active:translate-y-0.5 active:shadow-none flex items-center gap-1.5 cursor-pointer border border-white"
          >
            <Sparkles className="w-4 h-4 fill-amber-950" />
            <span>Sync Score</span>
          </motion.button>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-3 bg-white/15 hover:bg-white/25 text-white rounded-xl font-black text-xs transition-colors cursor-pointer border border-white/20"
          >
            Done
          </button>
        </div>
      </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
