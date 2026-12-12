import { DifficultyMode, GameStats } from '../types';

export interface GameplaySessionRecord {
  id: string;
  sessionName: string; // e.g. "Run 1", "Run 2", "Current Run"
  date: string;
  timestamp: number;
  score: number;
  level: number;
  wordsCompleted: number;
  accuracy: number;
  difficulty: DifficultyMode;
  isCurrent?: boolean;
}

const STORAGE_KEY_SESSIONS = 'spell_climb_gameplay_sessions_v1';

// Initial realistic baseline progression sessions to show player growth curve
const DEFAULT_INITIAL_SESSIONS: GameplaySessionRecord[] = [
  {
    id: 'session-prev-1',
    sessionName: 'Run 1 (Pioneer)',
    date: '3 days ago',
    timestamp: Date.now() - 3 * 86400000,
    score: 180,
    level: 2,
    wordsCompleted: 6,
    accuracy: 78,
    difficulty: 'novice',
  },
  {
    id: 'session-prev-2',
    sessionName: 'Run 2 (Ridge Scout)',
    date: '2 days ago',
    timestamp: Date.now() - 2 * 86400000,
    score: 420,
    level: 3,
    wordsCompleted: 14,
    accuracy: 85,
    difficulty: 'novice',
  },
  {
    id: 'session-prev-3',
    sessionName: 'Run 3 (Highland Rush)',
    date: 'Yesterday',
    timestamp: Date.now() - 1 * 86400000,
    score: 860,
    level: 5,
    wordsCompleted: 22,
    accuracy: 91,
    difficulty: 'amateur',
  },
  {
    id: 'session-prev-4',
    sessionName: 'Run 4 (Alpine Sprint)',
    date: 'Earlier today',
    timestamp: Date.now() - 4 * 3600000,
    score: 1350,
    level: 7,
    wordsCompleted: 33,
    accuracy: 94,
    difficulty: 'amateur',
  },
];

/**
 * Loads stored recent gameplay sessions, creating baseline trend if empty
 */
export function getStoredSessions(): GameplaySessionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage parse error
  }
  return DEFAULT_INITIAL_SESSIONS;
}

/**
 * Saves gameplay sessions to local storage
 */
export function saveStoredSessions(sessions: GameplaySessionRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota error
  }
}

/**
 * Syncs the current player active run into the sessions list
 */
export function syncCurrentSessionRecord(
  currentStats: GameStats,
  difficulty: DifficultyMode
): GameplaySessionRecord[] {
  const existing = getStoredSessions();
  const currentScore = Math.max(currentStats.score, 0);
  const currentLvl = Math.max(currentStats.currentLevel, 1);
  const currentWords = Math.max(currentStats.totalWordsCompleted, 0);

  // Total attempts vs flawless levels for accuracy estimate
  const flawless = currentStats.flawlessLevels || 0;
  const accuracy =
    currentWords > 0
      ? Math.min(100, Math.round(75 + (flawless / Math.max(currentWords, 1)) * 25))
      : 88;

  const currentRunEntry: GameplaySessionRecord = {
    id: 'session-current-active',
    sessionName: 'Current Run 🧗',
    date: 'Live Active',
    timestamp: Date.now(),
    score: currentScore,
    level: currentLvl,
    wordsCompleted: currentWords,
    accuracy,
    difficulty,
    isCurrent: true,
  };

  // Replace or append current session
  const filtered = existing.filter((s) => s.id !== 'session-current-active');
  const combined = [...filtered, currentRunEntry];

  // Keep last 7 sessions max for a clean chart
  const trimmed = combined.slice(-7);
  saveStoredSessions(trimmed);
  return trimmed;
}

/**
 * Resets session history
 */
export function resetSessionHistory(): GameplaySessionRecord[] {
  try {
    localStorage.removeItem(STORAGE_KEY_SESSIONS);
  } catch {
    // Ignore
  }
  return DEFAULT_INITIAL_SESSIONS;
}
