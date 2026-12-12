import { StoredWordItem } from '../types';
import {
  TWO_LETTER_TACTICAL_WORDS,
  COMMON_TACTICAL_WORDS,
  RECOGNIZED_WORDS_SET,
  getTacticalEmoji,
} from '../data/tacticalDictionary';
import { WORDS_BY_LEVEL } from '../data/words';

export const STORAGE_KEY_SET_ASIDE = 'spell_climb_set_aside_storage_v1';

// Build unified lookup dictionary
const ALL_WORDS_MAP = new Map<
  string,
  { word: string; clue: string; category: string; emoji: string; isTwoLetter: boolean }
>();

// 1. Initialize with 2-letter simplest words
Object.values(TWO_LETTER_TACTICAL_WORDS).forEach((item) => {
  ALL_WORDS_MAP.set(item.word.toUpperCase(), {
    word: item.word.toUpperCase(),
    clue: item.clue,
    category: item.category,
    emoji: item.emoji,
    isTwoLetter: true,
  });
});

// 2. Add curated common tactical words
Object.values(COMMON_TACTICAL_WORDS).forEach((item) => {
  const upper = item.word.toUpperCase();
  if (!ALL_WORDS_MAP.has(upper)) {
    ALL_WORDS_MAP.set(upper, {
      word: upper,
      clue: item.clue,
      category: item.category,
      emoji: item.emoji,
      isTwoLetter: upper.length === 2,
    });
  }
});

// 3. Add all words across all game levels
Object.values(WORDS_BY_LEVEL).forEach((levelWords) => {
  levelWords.forEach((item) => {
    const upper = item.word.toUpperCase();
    if (!ALL_WORDS_MAP.has(upper)) {
      ALL_WORDS_MAP.set(upper, {
        word: upper,
        clue: item.clue,
        category: item.category,
        emoji: item.emoji,
        isTwoLetter: upper.length === 2,
      });
    }
  });
});

// 4. Add all recognized words from RECOGNIZED_WORDS_SET
RECOGNIZED_WORDS_SET.forEach((w) => {
  const upper = w.toUpperCase();
  if (!ALL_WORDS_MAP.has(upper)) {
    ALL_WORDS_MAP.set(upper, {
      word: upper,
      clue: `A recognized English ${upper.length}-letter tactical word`,
      category: upper.length === 2 ? '2-Letter Simplest' : `${upper.length}-Letter Word`,
      emoji: getTacticalEmoji(upper),
      isTwoLetter: upper.length === 2,
    });
  }
});

/**
 * Check if a word is recognized as a valid English tactical word (2 to 5+ letters)
 */
export function isRecognizedTacticalWord(rawWord: string): boolean {
  if (!rawWord) return false;
  const upper = rawWord.trim().toUpperCase();
  return ALL_WORDS_MAP.has(upper) || RECOGNIZED_WORDS_SET.has(upper);
}

/**
 * Retrieve definition & metadata for a recognized tactical word
 */
export function getTacticalWordInfo(rawWord: string) {
  if (!rawWord) return null;
  const upper = rawWord.trim().toUpperCase();
  if (ALL_WORDS_MAP.has(upper)) {
    return ALL_WORDS_MAP.get(upper)!;
  }
  if (RECOGNIZED_WORDS_SET.has(upper)) {
    return {
      word: upper,
      clue: `A recognized English ${upper.length}-letter tactical word`,
      category: upper.length === 2 ? '2-Letter Simplest' : `${upper.length}-Letter Word`,
      emoji: getTacticalEmoji(upper),
      isTwoLetter: upper.length === 2,
    };
  }
  return null;
}

/**
 * Load all set-aside words from local storage
 */
export function loadStoredWords(): StoredWordItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SET_ASIDE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Save array of set-aside words to local storage
 */
export function saveStoredWords(items: StoredWordItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_SET_ASIDE, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export interface StoreAttemptResult {
  success: boolean;
  reason?: 'is_target' | 'already_stored' | 'invalid' | 'too_short';
  item?: StoredWordItem;
  updatedList: StoredWordItem[];
  bonusPoints: number;
}

/**
 * Calculate bonus points based on word length:
 * 2 letters: 15 pts
 * 3 letters: 20 pts
 * 4 letters: 25 pts
 * 5 letters: 30 pts
 * 6+ letters: 35 pts
 */
export function calculateTacticalBonusPoints(length: number): number {
  if (length <= 2) return 15;
  if (length === 3) return 20;
  if (length === 4) return 25;
  if (length === 5) return 30;
  return 35;
}

/**
 * Tactically set aside a correct spelling that is NOT needed to pass the level
 */
export function storeWordAttempt(
  candidateWord: string,
  targetWord: string,
  currentLevel: number
): StoreAttemptResult {
  const candidate = candidateWord.trim().toUpperCase();
  const target = targetWord.trim().toUpperCase();
  const existingList = loadStoredWords();

  if (candidate.length < 2) {
    return { success: false, reason: 'too_short', updatedList: existingList, bonusPoints: 0 };
  }

  // If candidate is the exact target word needed to pass the level
  if (candidate === target) {
    return { success: false, reason: 'is_target', updatedList: existingList, bonusPoints: 0 };
  }

  // Check if it's a valid recognized word
  const info = getTacticalWordInfo(candidate);
  if (!info) {
    return { success: false, reason: 'invalid', updatedList: existingList, bonusPoints: 0 };
  }

  const alreadyStored = existingList.some((item) => item.word.toUpperCase() === candidate);
  if (alreadyStored) {
    return { success: false, reason: 'already_stored', updatedList: existingList, bonusPoints: 0 };
  }

  // Award tactical bonus points based on word length (2L: 15, 3L: 20, 4L: 25, 5L: 30)
  const isTwoLetter = candidate.length === 2;
  const bonusPoints = calculateTacticalBonusPoints(candidate.length);

  const newItem: StoredWordItem = {
    word: candidate,
    clue: info.clue,
    category: info.category,
    emoji: info.emoji,
    length: candidate.length,
    bonusPoints,
    savedAt: new Date().toISOString(),
    levelDiscovered: currentLevel,
    isTwoLetterSimplest: isTwoLetter,
  };

  const updatedList = [newItem, ...existingList];
  saveStoredWords(updatedList);

  return {
    success: true,
    item: newItem,
    updatedList,
    bonusPoints,
  };
}

/**
 * Remove single word from storage
 */
export function removeStoredWord(wordToRemove: string): StoredWordItem[] {
  const existingList = loadStoredWords();
  const updated = existingList.filter((item) => item.word.toUpperCase() !== wordToRemove.toUpperCase());
  saveStoredWords(updated);
  return updated;
}

/**
 * Clear all stored words
 */
export function clearStoredWords(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_SET_ASIDE);
  } catch {
    // Ignore
  }
}
