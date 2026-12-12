export interface WordItem {
  word: string;
  clue: string;
  category: string;
  emoji: string;
  funFact?: string;
}

export interface MountainCamp {
  level: number;
  wordLength: number;
  name: string;
  altitude: number; // in meters
  bgGradient: string;
  accentColor: string;
  badge: string;
}

export type ClimberCharacter = 'fox' | 'bear' | 'rabbit' | 'hiker';

export type DifficultyMode = 'novice' | 'amateur' | 'pro';

export type GenderOption = 'male' | 'female' | 'non-binary' | 'other';

export type StarRarity = 'bronze' | 'silver' | 'gold' | 'diamond' | 'cosmic';

export interface StarAchievement {
  id: string;
  name: string;
  tagalogName: string;
  icon: string;
  category: 'trail' | 'mastery' | 'speed' | 'vocabulary' | 'resilience' | 'summit';
  description: string;
  requirement: string;
  rarity: StarRarity;
  sparkleColor: string;
  bgGradient: string;
  unlocked: boolean;
  unlockedAt?: string;
  currentProgress: number;
  targetProgress: number;
}

export interface UserProfile {
  username: string;
  fullName?: string;
  phoneNumber?: string;
  gender: GenderOption;
  age: number | string;
  avatarUrl?: string; // custom base64 image or preset
  climberTitle?: string;
  countryCode?: string;
  countryName?: string;
  countryFlag?: string;
  ownedStarIds?: string[];
  favoriteStarId?: string;
}

export interface LeaderboardCountry {
  code: string;
  name: string;
  flag: string;
}

export interface LeaderboardEntry {
  id: string;
  rank?: number;
  username: string;
  country: LeaderboardCountry;
  climber: ClimberCharacter;
  avatarUrl?: string;
  score: number;
  highestCamp: string;
  difficulty: DifficultyMode;
  streak: number;
  flawlessCount: number;
  timeSeconds: number;
  date: string;
  badge?: string;
  isCurrentUser?: boolean;
}

export interface StageTwist {
  title: string;
  description: string;
  icon: string;
  decoysCount: number;
  maxHints: number;
  isSummitBoss?: boolean;
}

export type AmbientSoundType = 'wind' | 'nature';

export interface GameSettings {
  difficulty: DifficultyMode;
  timerMode: boolean;
  timerSeconds: number;
  soundEnabled: boolean;
  speechEnabled: boolean;
  ambientSoundEnabled: boolean;
  ambientSoundType: AmbientSoundType;
  ambientVolume?: number;
  climber: ClimberCharacter;
  profile: UserProfile;
}

export type GameStatus = 'intro' | 'playing' | 'level_complete' | 'victory' | 'game_over';

export interface DailyStreakInfo {
  currentStreak: number;
  bestDailyStreak: number;
  lastPlayedDate: string;
  totalDaysPlayed: number;
  bonusPointsAwarded?: number;
}

export interface StoredWordItem {
  word: string;
  clue: string;
  category: string;
  emoji: string;
  length: number;
  bonusPoints: number;
  savedAt: string;
  levelDiscovered: number;
  isTwoLetterSimplest: boolean;
}

export interface GameStats {
  score: number;
  highScore: number;
  currentLevel: number;
  currentChallenge: number; // 1 to 5
  totalWordsCompleted: number;
  flawlessLevels: number;
  currentStreak: number;
  bestStreak: number;
  totalTimeSeconds: number;
  hintsUsedTotal: number;
  dailyStreak?: DailyStreakInfo;
  ownedStarIds?: string[];
  starsEarnedThisRun?: string[];
  storedWordsCount?: number;
}
