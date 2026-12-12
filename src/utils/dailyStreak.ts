export interface DailyStreakData {
  currentStreak: number;
  bestDailyStreak: number;
  lastPlayedDate: string; // YYYY-MM-DD
  totalDaysPlayed: number;
  lastBonusClaimedDate?: string;
  bonusPointsAwarded?: number;
}

const STORAGE_KEY_DAILY_STREAK = 'spell_climb_daily_streak_v1';

// Helper to format Date to standard YYYY-MM-DD in local time
export const getTodayDateString = (d: Date = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Calculate difference in days between two YYYY-MM-DD strings
export const getDayDifference = (dateStrA: string, dateStrB: string): number => {
  const [yA, mA, dA] = dateStrA.split('-').map(Number);
  const [yB, mB, dB] = dateStrB.split('-').map(Number);
  const utcA = Date.UTC(yA, mA - 1, dA);
  const utcB = Date.UTC(yB, mB - 1, dB);
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((utcB - utcA) / msPerDay);
};

export const getDailyStreakData = (): DailyStreakData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DAILY_STREAK);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // Ignore error
  }
  return {
    currentStreak: 0,
    bestDailyStreak: 0,
    lastPlayedDate: '',
    totalDaysPlayed: 0,
  };
};

export interface DailyStreakCheckResult {
  streakData: DailyStreakData;
  isNewDay: boolean;
  isConsecutive: boolean;
  bonusPoints: number;
  streakStatusText: string;
}

/**
 * Checks and updates the daily streak upon starting or continuing gameplay.
 * Calculates bonus points based on streak length:
 * Day 1: +15 pts
 * Day 2: +30 pts
 * Day 3: +50 pts
 * Day 4: +75 pts
 * Day 5: +100 pts
 * Day 6: +130 pts
 * Day 7+: +175 pts (Summit Pioneer bonus)
 */
export const checkAndClaimDailyStreak = (): DailyStreakCheckResult => {
  const today = getTodayDateString();
  const stored = getDailyStreakData();

  if (!stored.lastPlayedDate) {
    // First time playing!
    const newStreak = 1;
    const bonus = 15;
    const updated: DailyStreakData = {
      currentStreak: newStreak,
      bestDailyStreak: 1,
      lastPlayedDate: today,
      totalDaysPlayed: 1,
      lastBonusClaimedDate: today,
      bonusPointsAwarded: bonus,
    };
    try {
      localStorage.setItem(STORAGE_KEY_DAILY_STREAK, JSON.stringify(updated));
    } catch {
      // Ignore
    }
    return {
      streakData: updated,
      isNewDay: true,
      isConsecutive: true,
      bonusPoints: bonus,
      streakStatusText: 'Welcome Expedition Bonus! Day 1 Streak Started! 🏔️',
    };
  }

  if (stored.lastPlayedDate === today) {
    // Already played today
    return {
      streakData: stored,
      isNewDay: false,
      isConsecutive: true,
      bonusPoints: 0,
      streakStatusText: `${stored.currentStreak} Day Streak Active! 🔥`,
    };
  }

  const diffDays = getDayDifference(stored.lastPlayedDate, today);

  if (diffDays === 1) {
    // Consecutive day streak!
    const newStreak = stored.currentStreak + 1;
    const bestStreak = Math.max(newStreak, stored.bestDailyStreak || 0);

    // Calculate scaling daily streak bonus reward
    let bonus = 20;
    if (newStreak === 2) bonus = 30;
    else if (newStreak === 3) bonus = 50;
    else if (newStreak === 4) bonus = 75;
    else if (newStreak === 5) bonus = 100;
    else if (newStreak === 6) bonus = 135;
    else if (newStreak >= 7) bonus = 175; // 7+ days mountain master

    const updated: DailyStreakData = {
      currentStreak: newStreak,
      bestDailyStreak: bestStreak,
      lastPlayedDate: today,
      totalDaysPlayed: (stored.totalDaysPlayed || 0) + 1,
      lastBonusClaimedDate: today,
      bonusPointsAwarded: bonus,
    };

    try {
      localStorage.setItem(STORAGE_KEY_DAILY_STREAK, JSON.stringify(updated));
    } catch {
      // Ignore
    }

    return {
      streakData: updated,
      isNewDay: true,
      isConsecutive: true,
      bonusPoints: bonus,
      streakStatusText: `${newStreak}-Day Consecutive Streak Reward! 🔥 +${bonus} Bonus Points`,
    };
  } else {
    // Streak broken (missed 1 or more days)
    const newStreak = 1;
    const bonus = 15;
    const updated: DailyStreakData = {
      currentStreak: 1,
      bestDailyStreak: stored.bestDailyStreak || 1,
      lastPlayedDate: today,
      totalDaysPlayed: (stored.totalDaysPlayed || 0) + 1,
      lastBonusClaimedDate: today,
      bonusPointsAwarded: bonus,
    };

    try {
      localStorage.setItem(STORAGE_KEY_DAILY_STREAK, JSON.stringify(updated));
    } catch {
      // Ignore
    }

    return {
      streakData: updated,
      isNewDay: true,
      isConsecutive: false,
      bonusPoints: bonus,
      streakStatusText: `New Daily Expedition Begun! Day 1 Streak Started! 🧗`,
    };
  }
};
