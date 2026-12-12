/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, Volume2, X, AlertTriangle, ShieldCheck, Footprints, Mountain, MountainSnow } from 'lucide-react';

import { ClimberCharacter, DifficultyMode, GameSettings, GameStats, GameStatus, StageTwist, WordItem, StarAchievement, StoredWordItem } from './types';
import { MOUNTAIN_CAMPS, WORDS_BY_LEVEL, ENCOURAGEMENTS } from './data/words';
import { soundEffects, speakWord, ambientAudio } from './utils/audio';
import { getStageTwist, generateDecoyLetters, DIFFICULTY_DETAILS } from './utils/difficulty';
import { TopHeader } from './components/TopHeader';
import { MountainClimbVisual } from './components/MountainClimbVisual';
import { LetterSlots } from './components/LetterSlots';
import { ScrambledTiles } from './components/ScrambledTiles';
import { OnscreenKeyboard } from './components/OnscreenKeyboard';
import { EncouragementOverlay } from './components/EncouragementOverlay';
import { VictoryModal } from './components/VictoryModal';
import { StartScreen } from './components/StartScreen';
import { ProfileModal } from './components/ProfileModal';
import { DailyStreakModal } from './components/DailyStreakModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { StarShowcaseModal } from './components/StarShowcaseModal';
import { SetAsideStorageModal } from './components/SetAsideStorageModal';
import { GamerAuthModal } from './components/GamerAuthModal';
import { DifficultyBadge } from './components/DifficultyBadge';
import { detectPlayerCountry } from './utils/geoDetect';
import { validateFirestoreConnection, syncGamerProgress, GamerRecord } from './services/firebase';
import {
  checkAndClaimDailyStreak,
  getDailyStreakData,
  DailyStreakData,
} from './utils/dailyStreak';
import {
  loadOwnedStarIds,
  saveOwnedStarIds,
  checkNewStarUnlocks,
} from './utils/stars';
import {
  loadStoredWords,
  storeWordAttempt,
  removeStoredWord,
  clearStoredWords,
  isRecognizedTacticalWord,
} from './utils/setAsideStorage';

const STORAGE_KEY_HIGHSCORE = 'spell_climb_highscore_v1';
const STORAGE_KEY_SETTINGS = 'spell_climb_settings_v1';
const CHALLENGES_PER_LEVEL = 5;

interface TileItem {
  id: string;
  letter: string;
  isDecoy?: boolean;
}

export default function App() {
  // Settings with Profile & Difficulty
  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          difficulty: parsed.difficulty || 'novice',
          timerMode: parsed.timerMode || false,
          timerSeconds: parsed.timerSeconds || 35,
          soundEnabled: parsed.soundEnabled !== false,
          speechEnabled: parsed.speechEnabled === true, // Default off: user must explicitly toggle on
          ambientSoundEnabled: parsed.ambientSoundEnabled === true,
          ambientSoundType: parsed.ambientSoundType || 'wind',
          ambientVolume: parsed.ambientVolume || 0.35,
          climber: parsed.climber || 'fox',
          profile: parsed.profile
            ? {
                ...parsed.profile,
                countryCode: parsed.profile.countryCode || 'NG',
                countryName: parsed.profile.countryName || 'Nigeria',
                countryFlag: parsed.profile.countryFlag || '🇳🇬',
              }
            : {
                username: 'Trailblazer',
                gender: 'non-binary',
                age: 10,
                countryCode: 'NG',
                countryName: 'Nigeria',
                countryFlag: '🇳🇬',
              },
        };
      }
    } catch {
      // Ignore
    }
    return {
      difficulty: 'novice',
      timerMode: false,
      timerSeconds: 35,
      soundEnabled: true,
      speechEnabled: false, // Default left off
      ambientSoundEnabled: false,
      ambientSoundType: 'wind',
      ambientVolume: 0.35,
      climber: 'fox',
      profile: {
        username: 'Trailblazer',
        gender: 'non-binary',
        age: 10,
        countryCode: 'NG',
        countryName: 'Nigeria',
        countryFlag: '🇳🇬',
      },
    };
  });

  // Game Status
  const [gameStatus, setGameStatus] = useState<GameStatus>('intro');

  // Profile Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  // Leaderboard Modal State
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);

  // Star Constellation Modal & State
  const [isStarsModalOpen, setIsStarsModalOpen] = useState<boolean>(false);
  const [ownedStarIds, setOwnedStarIds] = useState<string[]>(() => loadOwnedStarIds());
  const [latestUnlockedStar, setLatestUnlockedStar] = useState<StarAchievement | null>(null);

  // Daily Streak Modal & State
  const [isDailyStreakModalOpen, setIsDailyStreakModalOpen] = useState<boolean>(false);
  const [dailyStreakState, setDailyStreakState] = useState<DailyStreakData>(() => getDailyStreakData());
  const [todayBonusAwarded, setTodayBonusAwarded] = useState<number>(0);

  // Set Aside Storage State & Modal
  const [storedWords, setStoredWords] = useState<StoredWordItem[]>(() => loadStoredWords());
  const [isStorageModalOpen, setIsStorageModalOpen] = useState<boolean>(false);

  // Cloud Gamer Auth & Database Modal
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Stats
  const [stats, setStats] = useState<GameStats>(() => {
    let highScore = 0;
    try {
      highScore = parseInt(localStorage.getItem(STORAGE_KEY_HIGHSCORE) || '0', 10);
    } catch {
      // Ignore
    }
    const initialStreak = getDailyStreakData();
    const initialStored = loadStoredWords();
    return {
      score: 0,
      highScore,
      currentLevel: 1,
      currentChallenge: 1,
      totalWordsCompleted: 0,
      flawlessLevels: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalTimeSeconds: 0,
      hintsUsedTotal: 0,
      dailyStreak: initialStreak,
      storedWordsCount: initialStored.length,
    };
  });

  // Current Level & Stage Twist State
  const [currentWordItem, setCurrentWordItem] = useState<WordItem | null>(null);
  const [currentStageTwist, setCurrentStageTwist] = useState<StageTwist | null>(null);
  const [hintsUsedThisWord, setHintsUsedThisWord] = useState<number>(0);
  const [enteredLetters, setEnteredLetters] = useState<string[]>([]);
  const [scrambledTiles, setScrambledTiles] = useState<TileItem[]>([]);
  const [usedTileIds, setUsedTileIds] = useState<Set<string>>(new Set());
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(new Set());

  // Attempt feedback & animation states
  const [mistakesCount, setMistakesCount] = useState<number>(0);
  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'error' | 'hint' | 'info' } | null>(null);
  const [isErrorShake, setIsErrorShake] = useState<boolean>(false);
  const [isSuccessGlow, setIsSuccessGlow] = useState<boolean>(false);
  const [recentScorePopup, setRecentScorePopup] = useState<{ points: number; label: string; id: number } | null>(null);
  const [difficultyJustUpdated, setDifficultyJustUpdated] = useState<boolean>(false);
  const [encouragementData, setEncouragementData] = useState<{
    message: string;
    wordItem: WordItem;
    isFlawless: boolean;
    scoreGained: number;
    currentChallenge: number;
    isLevelComplete: boolean;
  } | null>(null);

  // Cycle difficulty directly from the badge with smooth framer-motion transition
  const handleCycleDifficulty = useCallback(() => {
    setSettings((prev) => {
      const current = prev.difficulty || 'novice';
      const nextDiff: DifficultyMode =
        current === 'novice' ? 'amateur' : current === 'amateur' ? 'pro' : 'novice';
      setDifficultyJustUpdated(true);
      setTimeout(() => setDifficultyJustUpdated(false), 2400);
      soundEffects.playPop();
      setFeedbackMessage({
        text: `Difficulty changed to ${DIFFICULTY_DETAILS[nextDiff].label} ${DIFFICULTY_DETAILS[nextDiff].icon}!`,
        type: 'info',
      });
      return { ...prev, difficulty: nextDiff };
    });
  }, []);

  // Timer Mode State
  const activeDifficultyTime = DIFFICULTY_DETAILS[settings.difficulty || 'novice'].timerSeconds;
  const [timeLeft, setTimeLeft] = useState<number>(activeDifficultyTime);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Mobile Mountain Sheet Modal
  const [showMountainSheet, setShowMountainSheet] = useState<boolean>(false);

  // Used words set to prevent repeats in the current playthrough
  const usedWordsInRun = useRef<Set<string>>(new Set());

  // Check and award daily streak bonus on initial launch, and detect player's country based on where they access from
  useEffect(() => {
    // 1. Mandatory Firestore connection health check
    validateFirestoreConnection();

    // 2. Detect country of where the player is accessing the game from
    detectPlayerCountry().then((detected) => {
      setSettings((prev) => {
        // If user already has an explicitly chosen country, keep it, otherwise default to detected location
        const currentCode = prev.profile?.countryCode;
        if (!currentCode || currentCode === 'NG') {
          return {
            ...prev,
            profile: {
              ...(prev.profile || {
                username: 'Trailblazer',
                gender: 'non-binary',
                age: 10,
              }),
              countryCode: detected.countryCode,
              countryName: detected.countryName,
              countryFlag: detected.countryFlag,
            },
          };
        }
        return prev;
      });
    });

    const result = checkAndClaimDailyStreak();
    setDailyStreakState(result.streakData);
    setStats((prev) => ({
      ...prev,
      dailyStreak: result.streakData,
      score: result.isNewDay && result.bonusPoints > 0 ? prev.score + result.bonusPoints : prev.score,
    }));

    if (result.isNewDay && result.bonusPoints > 0) {
      setTodayBonusAwarded(result.bonusPoints);
      // Brief delay before showing daily streak bonus modal
      const timer = setTimeout(() => {
        setIsDailyStreakModalOpen(true);
        soundEffects.playVictory();
      }, 700);
      return () => clearTimeout(timer);
    }
  }, []);

  // Update sound state when setting changes
  useEffect(() => {
    soundEffects.setMuted(!settings.soundEnabled);
    ambientAudio.setMuted(!settings.soundEnabled);
  }, [settings.soundEnabled]);

  // Ambient Mountain Atmosphere Audio lifecycle controller
  useEffect(() => {
    if (settings.ambientSoundEnabled) {
      ambientAudio.setMuted(!settings.soundEnabled);
      if (gameStatus === 'victory') {
        ambientAudio.duck(true);
      } else {
        ambientAudio.duck(false);
        ambientAudio.start(settings.ambientSoundType || 'wind', settings.ambientVolume || 0.35);
      }
    } else {
      ambientAudio.stop();
    }

    return () => {
      // Don't stop abruptly on quick rerenders, but cleanup if component unmounts
    };
  }, [settings.ambientSoundEnabled, settings.ambientSoundType, settings.ambientVolume, settings.soundEnabled, gameStatus]);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  // Function to pick a word for a given level
  const pickWordForLevel = useCallback((level: number): WordItem => {
    const list = WORDS_BY_LEVEL[level] || WORDS_BY_LEVEL[1];
    const available = list.filter((w) => !usedWordsInRun.current.has(w.word.toUpperCase()));
    const pool = available.length > 0 ? available : list;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    usedWordsInRun.current.add(chosen.word.toUpperCase());
    return chosen;
  }, []);

  // Helper to scramble word letters and inject deceptive decoy letters
  const generateScrambledTiles = useCallback((word: string, decoysCount: number): TileItem[] => {
    const letters = word.toUpperCase().split('');
    const decoys = generateDecoyLetters(word, decoysCount);

    const realTiles: TileItem[] = letters.map((letter, idx) => ({
      id: `tile-real-${idx}-${letter}-${Math.random().toString(36).substring(2, 6)}`,
      letter,
      isDecoy: false,
    }));

    const decoyTiles: TileItem[] = decoys.map((letter, idx) => ({
      id: `tile-decoy-${idx}-${letter}-${Math.random().toString(36).substring(2, 6)}`,
      letter,
      isDecoy: true,
    }));

    const allTiles = [...realTiles, ...decoyTiles];

    // Ensure it's not identical to the target word
    let shuffled = [...allTiles].sort(() => Math.random() - 0.5);
    if (decoysCount === 0 && shuffled.map((t) => t.letter).join('') === word.toUpperCase()) {
      shuffled = [...shuffled].reverse();
    }
    return shuffled;
  }, []);

  // Setup a specific level & challenge
  const setupLevel = useCallback((levelNum: number, challengeNum: number = 1) => {
    const wordItem = pickWordForLevel(levelNum);
    const twist = getStageTwist(levelNum, challengeNum, settings.difficulty || 'novice');
    const timeLimit = DIFFICULTY_DETAILS[settings.difficulty || 'novice'].timerSeconds;

    setCurrentWordItem(wordItem);
    setCurrentStageTwist(twist);
    setHintsUsedThisWord(0);
    setEnteredLetters([]);
    setUsedTileIds(new Set());
    setRevealedIndices(new Set());
    setMistakesCount(0);
    setFeedbackMessage(null);
    setIsErrorShake(false);
    setIsSuccessGlow(false);
    setTimeLeft(timeLimit);

    const tiles = generateScrambledTiles(wordItem.word, twist.decoysCount);
    setScrambledTiles(tiles);

    // Auto-pronounce on word load if speech enabled
    if (settings.speechEnabled) {
      setTimeout(() => {
        speakWord(wordItem.word, true);
      }, 350);
    }
  }, [pickWordForLevel, generateScrambledTiles, settings.difficulty, settings.speechEnabled]);

  // Start / Restart Game
  const startNewGame = useCallback(() => {
    usedWordsInRun.current.clear();
    setStats((prev) => ({
      ...prev,
      score: 0,
      currentLevel: 1,
      currentChallenge: 1,
      totalWordsCompleted: 0,
      flawlessLevels: 0,
      currentStreak: 0,
      totalTimeSeconds: 0,
      hintsUsedTotal: 0,
    }));
    setGameStatus('playing');
    setupLevel(1, 1);
  }, [setupLevel]);

  // Timer Tick
  useEffect(() => {
    if (gameStatus !== 'playing' || !settings.timerMode) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFeedbackMessage({ text: "Time's up! Keep climbing, you can do it!", type: 'info' });
          soundEffects.playWrong();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, settings.timerMode]);

  // Handle Setting Aside a word that is not needed to pass the level
  const handleSetAsideAttempt = useCallback((wordToSave?: string) => {
    if (gameStatus !== 'playing' || !currentWordItem) return;
    const candidate = (wordToSave || enteredLetters.join('')).trim().toUpperCase();

    if (!candidate || candidate.length < 2) {
      setFeedbackMessage({
        text: 'Type at least 2 letters (words from 2 to 5 letters like ACT, UP, GO, PLAN) to bank! 📦',
        type: 'info',
      });
      return;
    }

    const result = storeWordAttempt(candidate, currentWordItem.word, stats.currentLevel);

    if (!result.success) {
      if (result.reason === 'is_target') {
        setFeedbackMessage({
          text: `"${candidate}" is the target word needed to pass this camp! Click 'Check!' to climb higher! 🧗`,
          type: 'info',
        });
      } else if (result.reason === 'already_stored') {
        setFeedbackMessage({
          text: `"${candidate}" is already saved in your Set Aside Storage! 📦`,
          type: 'info',
        });
        setEnteredLetters([]);
        setUsedTileIds(new Set());
      } else if (result.reason === 'invalid') {
        setFeedbackMessage({
          text: `"${candidate}" is not a recognized word. Try words from 2 to 5 letters (e.g. ACT, UP, GO, PLAN)!`,
          type: 'error',
        });
      } else {
        setFeedbackMessage({
          text: 'Tactical words must be at least 2 letters.',
          type: 'error',
        });
      }
      return;
    }

    soundEffects.playStorageBank();
    setStoredWords(result.updatedList);

    const wordLen = candidate.length;
    setStats((prev) => {
      const newScore = prev.score + result.bonusPoints;
      const newHighScore = Math.max(newScore, prev.highScore);
      try {
        localStorage.setItem(STORAGE_KEY_HIGHSCORE, newHighScore.toString());
      } catch {
        // Ignore
      }
      const updatedStats: GameStats = {
        ...prev,
        score: newScore,
        highScore: newHighScore,
        storedWordsCount: result.updatedList.length,
      };

      const { newlyUnlocked, updatedOwnedIds } = checkNewStarUnlocks(updatedStats, ownedStarIds);
      if (newlyUnlocked.length > 0) {
        setOwnedStarIds(updatedOwnedIds);
        saveOwnedStarIds(updatedOwnedIds);
        setLatestUnlockedStar(newlyUnlocked[0]);
        soundEffects.playStarAward();
      }

      // Auto-sync progress to cloud database if gamer has phone number
      if (settings.profile?.phoneNumber) {
        syncGamerProgress(settings.profile.phoneNumber, updatedStats, settings.profile);
      }

      return updatedStats;
    });

    setRecentScorePopup({
      points: result.bonusPoints,
      label: `${wordLen}L Banked!`,
      id: Date.now(),
    });

    setFeedbackMessage({
      text: `📦 "${candidate}" automatically banked to Set Aside Storage! (+${result.bonusPoints} pts) [${wordLen}-Letter Word ⭐]`,
      type: 'info',
    });

    // Clear entered letters and release tiles back so player can resume level climb
    setEnteredLetters([]);
    setUsedTileIds(new Set());
  }, [gameStatus, currentWordItem, enteredLetters, stats.currentLevel, ownedStarIds, settings.profile]);

  const handleRemoveStoredWord = useCallback((word: string) => {
    const updated = removeStoredWord(word);
    setStoredWords(updated);
    setStats((prev) => ({ ...prev, storedWordsCount: updated.length }));
  }, []);

  const handleClearAllStoredWords = useCallback(() => {
    clearStoredWords();
    setStoredWords([]);
    setStats((prev) => ({ ...prev, storedWordsCount: 0 }));
  }, []);

  // Shared word validation logic (used for both auto-enter and manual check)
  const validateWordAttempt = useCallback((candidateLetters: string[]) => {
    if (gameStatus !== 'playing' || !currentWordItem) return;
    const targetWord = currentWordItem.word.toUpperCase();
    const candidate = candidateLetters.join('').toUpperCase();

    if (!candidate || candidate.length < 2) {
      setFeedbackMessage({
        text: `Word needs ${targetWord.length} letters! Fill all slots, or spell any 2 to 5-letter word to automatically bank it 📦.`,
        type: 'info',
      });
      return;
    }

    // 1. Target word spelled correctly! 🎉
    if (candidate === targetWord) {
      soundEffects.playCorrect();
      setIsSuccessGlow(true);

      const isFlawless = mistakesCount === 0;

      // Multiplier based on difficulty
      const diffMultiplier =
        settings.difficulty === 'pro' ? 1.5 : settings.difficulty === 'amateur' ? 1.25 : 1.0;

      let basePoints = Math.round(10 * diffMultiplier);
      if (isFlawless) basePoints += Math.round(5 * diffMultiplier);

      // Speed bonus if timer mode is active
      if (settings.timerMode && timeLeft > 0) {
        const speedBonus = Math.floor(timeLeft / 4);
        basePoints += speedBonus;
      }

      // Camp Conquest bonus if completing challenge 5/5
      const isLevelComplete = stats.currentChallenge >= CHALLENGES_PER_LEVEL;
      if (isLevelComplete) {
        basePoints += Math.round(30 * diffMultiplier); // Level completion bonus
      }

      // Trigger Confetti Burst
      confetti({
        particleCount: isLevelComplete ? 80 : 45,
        spread: isLevelComplete ? 80 : 60,
        origin: { y: 0.6 },
      });

      // Update stats and check star achievement unlocks
      setStats((prev) => {
        const newScore = prev.score + basePoints;
        const newHighScore = Math.max(newScore, prev.highScore);
        const newStreak = prev.currentStreak + 1;
        try {
          localStorage.setItem(STORAGE_KEY_HIGHSCORE, newHighScore.toString());
        } catch {
          // Ignore
        }
        const updatedStats: GameStats = {
          ...prev,
          score: newScore,
          highScore: newHighScore,
          totalWordsCompleted: prev.totalWordsCompleted + 1,
          flawlessLevels: isFlawless ? prev.flawlessLevels + 1 : prev.flawlessLevels,
          currentStreak: newStreak,
          bestStreak: Math.max(newStreak, prev.bestStreak),
        };

        // Check for new star achievements
        const { newlyUnlocked, updatedOwnedIds } = checkNewStarUnlocks(updatedStats, ownedStarIds);
        if (newlyUnlocked.length > 0) {
          setOwnedStarIds(updatedOwnedIds);
          saveOwnedStarIds(updatedOwnedIds);
          setLatestUnlockedStar(newlyUnlocked[0]);
          soundEffects.playStarAward();
        }

        // Auto-sync progress to cloud database if gamer has phone number
        if (settings.profile?.phoneNumber) {
          syncGamerProgress(settings.profile.phoneNumber, updatedStats, settings.profile);
        }

        return updatedStats;
      });

      setRecentScorePopup({
        points: basePoints,
        label: isLevelComplete ? 'Camp Cleared!' : isFlawless ? 'Flawless' : 'Correct',
        id: Date.now(),
      });

      const isFinalSummitLevel = stats.currentLevel >= MOUNTAIN_CAMPS.length && isLevelComplete;

      if (isFinalSummitLevel) {
        // Summit victory!
        setTimeout(() => {
          soundEffects.playVictory();
          setGameStatus('victory');
        }, 600);
      } else {
        // Next Word or Camp Cleared Celebration
        const randomEncouragement = isLevelComplete
          ? 'Camp Cleared! Ascending Higher!'
          : ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];

        setTimeout(() => {
          if (isLevelComplete) {
            soundEffects.playLevelUp();
          } else {
            soundEffects.playCorrect();
          }
          setEncouragementData({
            message: randomEncouragement,
            wordItem: currentWordItem,
            isFlawless,
            scoreGained: basePoints,
            currentChallenge: stats.currentChallenge,
            isLevelComplete,
          });
          setGameStatus('level_complete');
        }, 500);
      }
      return;
    }

    // 2. Candidate does NOT match target word:
    // Check if candidate is ANY recognized English word (2 to 5+ letters): AUTOMATICALLY BANK!
    if (isRecognizedTacticalWord(candidate)) {
      handleSetAsideAttempt(candidate);
      return;
    }

    // 3. Shorter word attempt that is not recognized:
    if (candidate.length < targetWord.length) {
      setFeedbackMessage({
        text: `"${candidate}" is not a recognized word. Fill all ${targetWord.length} slots for "${targetWord[0]}...", or spell any 2-5 letter word!`,
        type: 'info',
      });
      return;
    }

    // 4. INCORRECT SPELLING 💭
    soundEffects.playWrong();
    setIsErrorShake(true);
    const newMistakes = mistakesCount + 1;
    setMistakesCount(newMistakes);

    setStats((prev) => ({ ...prev, currentStreak: 0 }));

    if (newMistakes >= 2) {
      setFeedbackMessage({
        text: `Wrong spelling! ❌ Hint: Starts with "${targetWord[0]}"`,
        type: 'error',
      });
    } else {
      setFeedbackMessage({
        text: 'Wrong spelling! ❌ Check the letters and try again.',
        type: 'error',
      });
    }

    // Stop shake animation after 500ms
    setTimeout(() => {
      setIsErrorShake(false);
    }, 500);

    // Auto-clear wrong letters and return tiles to tray after 750ms so user can immediately re-attempt
    setTimeout(() => {
      setEnteredLetters([]);
      setUsedTileIds(new Set());
    }, 750);
  }, [
    gameStatus,
    currentWordItem,
    mistakesCount,
    settings.difficulty,
    settings.timerMode,
    settings.profile,
    timeLeft,
    stats.currentLevel,
    stats.currentChallenge,
    ownedStarIds,
    handleSetAsideAttempt,
  ]);

  // Handle Letter Entry with Auto-Enter & Auto-Bank check
  const handleAddLetter = useCallback((char: string, tileId?: string) => {
    if (gameStatus !== 'playing' || !currentWordItem || isErrorShake || isSuccessGlow) return;
    const targetWord = currentWordItem.word.toUpperCase();
    const maxAllowedLetters = Math.max(targetWord.length, 5);

    if (enteredLetters.length >= maxAllowedLetters) return;

    soundEffects.playPop();

    // If a tileId is provided, mark it as used
    if (tileId) {
      setUsedTileIds((prev) => new Set(prev).add(tileId));
    } else {
      // Find matching unused scrambled tile if any
      const matchingUnused = scrambledTiles.find(
        (t) => t.letter === char.toUpperCase() && !usedTileIds.has(t.id)
      );
      if (matchingUnused) {
        setUsedTileIds((prev) => new Set(prev).add(matchingUnused.id));
      }
    }

    const nextLetters = [...enteredLetters, char.toUpperCase()];
    setEnteredLetters(nextLetters);
    setFeedbackMessage(null);

    const nextWord = nextLetters.join('').toUpperCase();

    // 1. If exact target word spelled: EVALUATE IMMEDIATELY!
    if (nextWord === targetWord) {
      validateWordAttempt(nextLetters);
      return;
    }

    // 2. AUTO-ENTER ON FULL TARGET LENGTH (e.g. spelling ACT instead of CAT, or UP instead of GO):
    if (nextLetters.length === targetWord.length) {
      validateWordAttempt(nextLetters);
      return;
    }

    // 3. AUTO-BANK ON MAX LENGTH (5 letters):
    if (nextLetters.length === maxAllowedLetters) {
      validateWordAttempt(nextLetters);
      return;
    }
  }, [
    gameStatus,
    currentWordItem,
    enteredLetters,
    isErrorShake,
    isSuccessGlow,
    scrambledTiles,
    usedTileIds,
    validateWordAttempt,
  ]);

  // Handle Backspace
  const handleBackspace = useCallback(() => {
    if (gameStatus !== 'playing' || enteredLetters.length === 0 || isSuccessGlow) return;
    soundEffects.playDelete();

    const lastLetter = enteredLetters[enteredLetters.length - 1];
    setEnteredLetters((prev) => prev.slice(0, -1));

    // Release the corresponding tile
    const tileToFree = scrambledTiles
      .filter((t) => usedTileIds.has(t.id) && t.letter === lastLetter)
      .pop();

    if (tileToFree) {
      setUsedTileIds((prev) => {
        const next = new Set(prev);
        next.delete(tileToFree.id);
        return next;
      });
    }
  }, [gameStatus, enteredLetters, isSuccessGlow, scrambledTiles, usedTileIds]);

  // Handle Clear All
  const handleClear = useCallback(() => {
    if (gameStatus !== 'playing' || enteredLetters.length === 0 || isSuccessGlow) return;
    soundEffects.playDelete();
    setEnteredLetters([]);
    setUsedTileIds(new Set());
  }, [gameStatus, enteredLetters.length, isSuccessGlow]);

  // Handle clicking a specific slot to remove that letter
  const handleSlotClick = useCallback((index: number) => {
    if (gameStatus !== 'playing' || index >= enteredLetters.length || isSuccessGlow) return;
    soundEffects.playDelete();

    const letterToRemove = enteredLetters[index];
    const newLetters = enteredLetters.filter((_, idx) => idx !== index);
    setEnteredLetters(newLetters);

    // Free the matching tile
    const tileToFree = scrambledTiles.find(
      (t) => usedTileIds.has(t.id) && t.letter === letterToRemove
    );
    if (tileToFree) {
      setUsedTileIds((prev) => {
        const next = new Set(prev);
        next.delete(tileToFree.id);
        return next;
      });
    }
  }, [gameStatus, enteredLetters, isSuccessGlow, scrambledTiles, usedTileIds]);

  // Handle Hint
  const handleHint = useCallback(() => {
    if (gameStatus !== 'playing' || !currentWordItem || !currentStageTwist || isSuccessGlow) return;
    const maxHintsAllowed = currentStageTwist.maxHints;

    if (hintsUsedThisWord >= maxHintsAllowed) {
      setFeedbackMessage({
        text: `Max hints reached for this stage (${maxHintsAllowed}/${maxHintsAllowed}) 🏔️`,
        type: 'info',
      });
      return;
    }

    const targetWord = currentWordItem.word.toUpperCase();

    // Find first slot that is either empty or incorrect
    let hintIndex = -1;
    for (let i = 0; i < targetWord.length; i++) {
      if (enteredLetters[i] !== targetWord[i]) {
        hintIndex = i;
        break;
      }
    }

    if (hintIndex === -1 && enteredLetters.length < targetWord.length) {
      hintIndex = enteredLetters.length;
    }

    if (hintIndex !== -1) {
      const correctLetter = targetWord[hintIndex];
      // Hint sound disabled per user preference

      // Reset letters up to hint index and put the correct letter
      const newLetters = targetWord.substring(0, hintIndex + 1).split('');
      setEnteredLetters(newLetters);

      // Update used tiles to match (prefer non-decoy tiles)
      const newUsed = new Set<string>();
      newLetters.forEach((letter) => {
        const matchingTile = scrambledTiles.find(
          (t) => t.letter === letter && !newUsed.has(t.id)
        );
        if (matchingTile) {
          newUsed.add(matchingTile.id);
        }
      });
      setUsedTileIds(newUsed);

      setRevealedIndices((prev) => new Set(prev).add(hintIndex));
      setHintsUsedThisWord((prev) => prev + 1);
      setStats((prev) => ({ ...prev, hintsUsedTotal: prev.hintsUsedTotal + 1 }));
      setFeedbackMessage({
        text: `Hint: Letter ${hintIndex + 1} is "${correctLetter}"! 💡`,
        type: 'hint',
      });

      // Auto-enter if hint completed the word
      if (newLetters.length === targetWord.length) {
        validateWordAttempt(newLetters);
      }
    }
  }, [
    gameStatus,
    currentWordItem,
    currentStageTwist,
    isSuccessGlow,
    hintsUsedThisWord,
    enteredLetters,
    scrambledTiles,
    validateWordAttempt,
  ]);

  // Handle Pronunciation Click (Tagalog Speech)
  const handlePronounce = useCallback(() => {
    if (!currentWordItem) return;
    if (!settings.speechEnabled) {
      setFeedbackMessage({
        text: 'Tagalog Speech is OFF. Toggle ON Speech (🎙️) in the top header to listen!',
        type: 'info',
      });
      return;
    }
    speakWord(currentWordItem.word, true);
    setFeedbackMessage({
      text: 'Pronouncing in Tagalog 🇵🇭🔊',
      type: 'info',
    });
  }, [currentWordItem, settings.speechEnabled]);

  // Handle Word Submission / Manual Check
  const handleSubmitWord = useCallback(() => {
    validateWordAttempt(enteredLetters);
  }, [validateWordAttempt, enteredLetters]);

  // Auto-bank valid tactical words (2-5 letters) when player pauses or enters non-prefix valid word
  useEffect(() => {
    if (gameStatus !== 'playing' || !currentWordItem || isErrorShake || isSuccessGlow) return;
    const candidate = enteredLetters.join('').toUpperCase();
    const target = currentWordItem.word.toUpperCase();

    if (candidate.length < 2) return;
    if (candidate === target) return;

    // If candidate is a recognized valid tactical word and is NOT a prefix of the target word:
    // (e.g. target is "CAT", player types "UP" or "GO", or target is "PLANT", player types "ACT")
    if (isRecognizedTacticalWord(candidate) && !target.startsWith(candidate)) {
      const timer = setTimeout(() => {
        handleSetAsideAttempt(candidate);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [enteredLetters, currentWordItem, gameStatus, isErrorShake, isSuccessGlow, handleSetAsideAttempt]);

  // Handle advancing to next challenge or next level
  const handleNextChallenge = useCallback(() => {
    setEncouragementData(null);
    if (stats.currentChallenge >= CHALLENGES_PER_LEVEL) {
      // Advance to next level
      const nextLvl = stats.currentLevel + 1;

      // Auto-escalate difficulty with altitude progression when levels are conquered:
      // Level 1-2: Novice (Sunny Meadow, Pinecone Forest)
      // Level 3-5: Amateur (Crystal Waterfall, Eagle Ridge, Whispering Winds)
      // Level 6+: Pro (Cloud Haven, Glacier Blue, Starlight Plateau, The Great Peak)
      let nextDifficulty = settings.difficulty || 'novice';
      if (settings.difficulty === 'novice' && nextLvl >= 3) {
        nextDifficulty = 'amateur';
      } else if (settings.difficulty === 'amateur' && nextLvl >= 6) {
        nextDifficulty = 'pro';
      }

      if (nextDifficulty !== settings.difficulty) {
        setSettings((s) => ({ ...s, difficulty: nextDifficulty }));
        setDifficultyJustUpdated(true);
        setTimeout(() => setDifficultyJustUpdated(false), 2600);
        setFeedbackMessage({
          text: `Higher Altitude reached! Difficulty upgraded to ${DIFFICULTY_DETAILS[nextDifficulty].label} ${DIFFICULTY_DETAILS[nextDifficulty].icon}!`,
          type: 'info',
        });
      }

      setStats((prev) => ({
        ...prev,
        currentLevel: nextLvl,
        currentChallenge: 1,
      }));
      setGameStatus('playing');
      setupLevel(nextLvl, 1);
    } else {
      // Next word in current level
      const nextChallenge = stats.currentChallenge + 1;
      setStats((prev) => ({
        ...prev,
        currentChallenge: nextChallenge,
      }));
      setGameStatus('playing');
      setupLevel(stats.currentLevel, nextChallenge);
    }
  }, [stats.currentChallenge, stats.currentLevel, settings.difficulty, setupLevel]);

  // Physical Keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus !== 'playing' || isProfileModalOpen) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmitWord();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleAddLetter(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStatus, isProfileModalOpen, handleBackspace, handleSubmitWord, handleAddLetter]);

  // Shuffle scrambled letters
  const handleShuffleScrambled = useCallback(() => {
    if (!currentWordItem) return;
    soundEffects.playPop();
    setScrambledTiles((prev) => [...prev].sort(() => Math.random() - 0.5));
  }, [currentWordItem]);

  const currentCamp = MOUNTAIN_CAMPS.find((c) => c.level === stats.currentLevel) || MOUNTAIN_CAMPS[0];
  const nextCamp = MOUNTAIN_CAMPS.find((c) => c.level === stats.currentLevel + 1);
  const maxHintsForStage = currentStageTwist?.maxHints || 3;
  const hintsRemaining = Math.max(0, maxHintsForStage - hintsUsedThisWord);

  return (
    <div className="min-h-screen w-full bg-sky-200 text-slate-800 flex flex-col justify-between selection:bg-amber-200 font-sans">
      {/* Start Screen */}
      {gameStatus === 'intro' && (
        <StartScreen
          settings={settings}
          highScore={stats.highScore}
          dailyStreak={dailyStreakState}
          onOpenDailyStreak={() => setIsDailyStreakModalOpen(true)}
          onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
          onOpenStars={() => setIsStarsModalOpen(true)}
          onOpenStorage={() => setIsStorageModalOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          storedWordsCount={storedWords.length}
          onUpdateSettings={(newSettings) => setSettings((s) => ({ ...s, ...newSettings }))}
          onStartGame={startNewGame}
        />
      )}

      {/* Main Game Interface */}
      {gameStatus !== 'intro' && (
        <>
          {/* Top Sticky Header */}
          <TopHeader
            stats={stats}
            settings={settings}
            timeLeft={timeLeft}
            maxTime={activeDifficultyTime}
            recentScorePopup={recentScorePopup}
            onToggleSound={() => setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))}
            onToggleSpeech={() => {
              setSettings((s) => {
                const nextState = !s.speechEnabled;
                setFeedbackMessage({
                  text: nextState
                    ? 'Tagalog Speech Voice: ON 🇵🇭🔊'
                    : 'Tagalog Speech Voice: OFF 🔇',
                  type: 'info',
                });
                return { ...s, speechEnabled: nextState };
              });
            }}
            onToggleAmbient={() => {
              setSettings((s) => {
                const nextAmbient = !s.ambientSoundEnabled;
                const typeName = s.ambientSoundType === 'wind' ? 'Mountain Wind 💨' : 'Alpine Nature 🌲';
                setFeedbackMessage({
                  text: nextAmbient
                    ? `Atmosphere Ambient: ON (${typeName}) 🏔️`
                    : 'Atmosphere Ambient: OFF 🔇',
                  type: 'info',
                });
                return { ...s, ambientSoundEnabled: nextAmbient };
              });
            }}
            onNewGame={startNewGame}
            onToggleMountainMap={() => setShowMountainSheet(true)}
            onOpenProfile={() => setIsProfileModalOpen(true)}
            onOpenDailyStreak={() => setIsDailyStreakModalOpen(true)}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            onOpenStars={() => setIsStarsModalOpen(true)}
            onOpenStorage={() => setIsStorageModalOpen(true)}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            storedWordsCount={storedWords.length}
          />

          {/* Main Game Arena Container */}
          <main className="flex-1 max-w-6xl w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
            {/* Left Column: Game Board (7 cols on large screens) */}
            <div className="lg:col-span-7 flex flex-col items-center">
              {/* Compact Mountain Progress Bar on Mobile/Tablet */}
              <div className="w-full lg:hidden mb-3">
                <MountainClimbVisual
                  currentLevel={stats.currentLevel}
                  climber={settings.climber}
                  compact={true}
                  score={stats.score}
                  currentChallenge={stats.currentChallenge}
                  challengesPerLevel={CHALLENGES_PER_LEVEL}
                />
              </div>

              {/* Word & Clue Card */}
              {currentWordItem && (
                <div
                  id="word-challenge-card"
                  className="w-full bg-white/60 backdrop-blur-md border-4 border-white rounded-3xl p-5 sm:p-7 shadow-xl relative overflow-hidden"
                >
                  {/* Camp & Challenge Progress Bar Header with Difficulty Icon */}
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b-2 border-sky-100 flex-wrap sm:flex-nowrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Difficulty Level Icon Badge with smooth framer-motion transition animation */}
                      <DifficultyBadge
                        difficulty={settings.difficulty || 'novice'}
                        onCycle={handleCycleDifficulty}
                        justUpdated={difficultyJustUpdated}
                      />

                      <span className="text-xs font-black text-sky-900 uppercase tracking-wider">
                        Level {stats.currentLevel} • {currentCamp.name}
                      </span>
                    </div>

                    {/* 5-Step Challenge Pips */}
                    <div className="flex items-center gap-1.5 bg-white/90 px-3 py-1 rounded-full border border-sky-200 shadow-xs shrink-0">
                      <span className="text-[10px] font-black text-sky-700 mr-0.5">
                        Word {stats.currentChallenge}/{CHALLENGES_PER_LEVEL}
                      </span>
                      {Array.from({ length: CHALLENGES_PER_LEVEL }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`w-3 h-3 rounded-full transition-all border ${
                            idx < stats.currentChallenge - 1
                              ? 'bg-emerald-500 border-emerald-600'
                              : idx === stats.currentChallenge - 1
                              ? 'bg-amber-400 border-amber-500 ring-2 ring-amber-200 scale-110'
                              : 'bg-slate-200 border-slate-300 opacity-60'
                          }`}
                          title={`Challenge ${idx + 1} of ${CHALLENGES_PER_LEVEL}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Category & Length Badge */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl">{currentWordItem.emoji}</span>
                      <div>
                        <span className="text-[10px] uppercase font-black tracking-widest text-sky-800 bg-sky-100/90 px-2.5 py-1 rounded-full border border-sky-200">
                          {currentWordItem.category}
                        </span>
                        <h2 className="text-xs sm:text-sm font-extrabold text-sky-950 mt-1">
                          Spell the {currentWordItem.word.length}-letter word
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      id="btn-pronounce-card"
                      onClick={handlePronounce}
                      className={`px-3 py-1.5 rounded-xl border-2 shadow-[0_3px_0_#bae6fd] active:translate-y-0.5 active:shadow-none transition-all flex items-center gap-1.5 text-xs font-black cursor-pointer ${
                        settings.speechEnabled
                          ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
                          : 'bg-white hover:bg-sky-50 text-sky-900 border-sky-200'
                      }`}
                      title={
                        settings.speechEnabled
                          ? 'Hear Tagalog word pronunciation 🇵🇭'
                          : 'Tagalog Speech is OFF (toggle ON in top bar)'
                      }
                    >
                      <Volume2
                        className={`w-4 h-4 ${
                          settings.speechEnabled ? 'text-emerald-600 animate-pulse' : 'text-sky-600'
                        }`}
                      />
                      <span className="hidden xs:inline">
                        {settings.speechEnabled ? 'Pronounce 🇵🇭' : 'Listen'}
                      </span>
                    </button>
                  </div>

                  {/* Clue sentence */}
                  <div className="bg-white/80 border-2 border-white rounded-2xl p-3.5 text-center mb-3 shadow-xs">
                    <p className="text-sm sm:text-base font-bold text-sky-950">
                      "{currentWordItem.clue}"
                    </p>
                  </div>

                  {/* Letter Slots */}
                  <LetterSlots
                    wordLength={currentWordItem.word.length}
                    enteredLetters={enteredLetters}
                    revealedIndices={revealedIndices}
                    isError={isErrorShake}
                    isSuccess={isSuccessGlow}
                    onSlotClick={handleSlotClick}
                  />

                  {/* Tactical Sub-word & 2-5 Letter Recognition Banner */}
                  {(() => {
                    const candidateStr = enteredLetters.join('').toUpperCase();
                    const wordLen = candidateStr.length;
                    const isNotTarget = Boolean(currentWordItem && candidateStr !== currentWordItem.word.toUpperCase());
                    const isValidTactical = wordLen >= 2 && isNotTarget && isRecognizedTacticalWord(candidateStr);

                    if (!isValidTactical) return null;

                    const bonusPts = wordLen <= 2 ? 15 : wordLen === 3 ? 20 : wordLen === 4 ? 25 : 30;

                    return (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="w-full bg-gradient-to-r from-emerald-100 via-teal-50 to-amber-100 border-2 border-emerald-400 rounded-2xl p-2.5 my-2 flex items-center justify-between gap-2 shadow-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xl animate-bounce">📦</span>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-emerald-950">
                                Tactical Word Detected: <span className="underline decoration-emerald-500 font-black">{candidateStr}</span>
                              </span>
                              <span className="text-[10px] font-black bg-emerald-200/90 text-emerald-950 px-1.5 py-0.2 rounded-md">
                                +{bonusPts} pts
                              </span>
                              <span className="text-[10px] font-black text-emerald-900 bg-emerald-200 px-1.5 py-0.2 rounded-md">
                                {wordLen}-Letter Word ⭐
                              </span>
                            </div>
                            <p className="text-[11px] text-emerald-800 font-semibold">
                              ✨ Auto-banking to your Set Aside Storage! No click needed.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          id="btn-quick-bank-subword"
                          onClick={() => handleSetAsideAttempt(candidateStr)}
                          className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black shadow-xs transition-all flex items-center gap-1 cursor-pointer shrink-0 border border-emerald-400 active:scale-95"
                          title="Instant Bank to Storage"
                        >
                          <span>Bank Now</span>
                          <span>⚡</span>
                        </button>
                      </motion.div>
                    );
                  })()}

                  {/* Feedback Message Bar */}
                  <AnimatePresence>
                    {feedbackMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className={`text-center text-xs font-black p-2.5 rounded-2xl my-2 flex items-center justify-center gap-1.5 border-2 shadow-xs ${
                          feedbackMessage.type === 'error'
                            ? 'bg-rose-50 text-rose-800 border-rose-300'
                            : feedbackMessage.type === 'hint'
                            ? 'bg-amber-50 text-amber-900 border-amber-300'
                            : 'bg-sky-50 text-sky-900 border-sky-300'
                        }`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{feedbackMessage.text}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Scrambled Letter Tiles with Decoys and Twist info */}
                  <ScrambledTiles
                    scrambledLetters={scrambledTiles}
                    usedTileIds={usedTileIds}
                    onTileClick={(id, letter) => handleAddLetter(letter, id)}
                    onShuffle={handleShuffleScrambled}
                    disabled={gameStatus !== 'playing'}
                    stageTwist={currentStageTwist || undefined}
                  />
                </div>
              )}

              {/* On-Screen Keyboard */}
              <OnscreenKeyboard
                onKeyPress={(char) => handleAddLetter(char)}
                onBackspace={handleBackspace}
                onClear={handleClear}
                onSubmit={handleSubmitWord}
                onHint={handleHint}
                onPronounce={handlePronounce}
                onSetAside={() => handleSetAsideAttempt()}
                onOpenStorage={() => setIsStorageModalOpen(true)}
                canSetAside={
                  enteredLetters.length >= 2 &&
                  Boolean(
                    currentWordItem &&
                      enteredLetters.join('').toUpperCase() !== currentWordItem.word.toUpperCase() &&
                      isRecognizedTacticalWord(enteredLetters.join(''))
                  )
                }
                setAsideWordPreview={
                  enteredLetters.length >= 2 ? enteredLetters.join('').toUpperCase() : undefined
                }
                storedWordsCount={storedWords.length}
                disabled={gameStatus !== 'playing'}
                canSubmit={
                  Boolean(
                    currentWordItem &&
                      (enteredLetters.length === currentWordItem.word.length ||
                        (enteredLetters.length >= 2 &&
                          isRecognizedTacticalWord(enteredLetters.join(''))))
                  )
                }
                hintsRemaining={hintsRemaining}
                availableLetters={scrambledTiles.map((t) => t.letter)}
                isSpeechEnabled={settings.speechEnabled}
              />
            </div>

            {/* Right Column: Full Mountain Trail Board (5 cols on large screens) */}
            <div className="hidden lg:block lg:col-span-5 sticky top-20">
              <MountainClimbVisual
                currentLevel={stats.currentLevel}
                climber={settings.climber}
                compact={false}
                score={stats.score}
                currentChallenge={stats.currentChallenge}
                challengesPerLevel={CHALLENGES_PER_LEVEL}
              />
            </div>
          </main>

          {/* Footer Info */}
          <footer className="w-full py-3 px-4 text-center text-xs font-semibold text-sky-900/70 border-t border-white/60 bg-white/40 backdrop-blur-xs">
            <p>
              Spell Climb • Level {stats.currentLevel} ({currentCamp.name} • {currentCamp.altitude}m) • Challenge {stats.currentChallenge}/{CHALLENGES_PER_LEVEL} • Mode: {DIFFICULTY_DETAILS[settings.difficulty || 'novice'].name}
            </p>
          </footer>
        </>
      )}

      {/* Level Completion Encouragement Modal */}
      <AnimatePresence>
        {gameStatus === 'level_complete' && encouragementData && (
          <EncouragementOverlay
            message={encouragementData.message}
            wordItem={encouragementData.wordItem}
            camp={currentCamp}
            climber={settings.climber}
            profile={settings.profile}
            isFlawless={encouragementData.isFlawless}
            scoreGained={encouragementData.scoreGained}
            currentChallenge={encouragementData.currentChallenge}
            challengesPerLevel={CHALLENGES_PER_LEVEL}
            isLevelComplete={encouragementData.isLevelComplete}
            onNext={handleNextChallenge}
            nextCamp={nextCamp}
            newStarUnlocked={latestUnlockedStar}
          />
        )}
      </AnimatePresence>

      {/* Summit Victory Modal */}
      <AnimatePresence>
        {gameStatus === 'victory' && (
          <VictoryModal
            stats={stats}
            climber={settings.climber}
            profile={settings.profile}
            onPlayAgain={startNewGame}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            onOpenStars={() => setIsStarsModalOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Star Constellation & Achievements Modal */}
      <StarShowcaseModal
        isOpen={isStarsModalOpen}
        onClose={() => setIsStarsModalOpen(false)}
        stats={stats}
        profile={settings.profile}
        ownedStarIds={ownedStarIds}
        onSelectFavoriteStar={(starId) =>
          setSettings((s) => ({
            ...s,
            profile: {
              ...(s.profile || {
                username: 'Trailblazer',
                gender: 'non-binary',
                age: 10,
              }),
              favoriteStarId: starId,
            },
          }))
        }
      />

      {/* Global World Leaderboard Modal */}
      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        stats={stats}
        profile={
          settings.profile || {
            username: 'Trailblazer',
            gender: 'non-binary',
            age: 10,
            countryCode: 'NG',
            countryName: 'Nigeria',
            countryFlag: '🇳🇬',
          }
        }
        climber={settings.climber}
        difficulty={settings.difficulty || 'novice'}
        onUpdateProfileCountry={(code, name, flag) => {
          setSettings((s) => ({
            ...s,
            profile: {
              ...(s.profile || {
                username: 'Trailblazer',
                gender: 'non-binary',
                age: 10,
                countryCode: 'NG',
                countryName: 'Nigeria',
                countryFlag: '🇳🇬',
              }),
              countryCode: code,
              countryName: name,
              countryFlag: flag,
            },
          }));
        }}
      />

      {/* Player Profile & Expedition Settings Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        settings={settings}
        stats={stats}
        onUpdateSettings={(newSettings) => setSettings((s) => ({ ...s, ...newSettings }))}
        onOpenStorage={() => setIsStorageModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Cloud Gamer Database Auth & Query Modal */}
      <GamerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        settings={settings}
        stats={stats}
        onGamerLoaded={(newProfile, record) => {
          setSettings((prev) => ({
            ...prev,
            profile: newProfile,
            climber: (record.climber as ClimberCharacter) || prev.climber,
          }));

          if (record.highScore && record.highScore > stats.highScore) {
            setStats((prev) => ({
              ...prev,
              highScore: record.highScore,
            }));
          }

          setFeedbackMessage({
            text: `Synced with cloud gamer database for ${newProfile.fullName || newProfile.username}! ☁️`,
            type: 'info',
          });
        }}
      />

      {/* Daily Streak Celebration & Calendar Modal */}
      <DailyStreakModal
        isOpen={isDailyStreakModalOpen}
        onClose={() => setIsDailyStreakModalOpen(false)}
        streakInfo={dailyStreakState}
        bonusClaimedToday={todayBonusAwarded}
      />

      {/* Set Aside Storage Tactical Vault Modal */}
      <SetAsideStorageModal
        isOpen={isStorageModalOpen}
        onClose={() => setIsStorageModalOpen(false)}
        storedWords={storedWords}
        onRemoveWord={handleRemoveStoredWord}
        onClearAll={handleClearAllStoredWords}
      />

      {/* Mobile Mountain Sheet Modal */}
      <AnimatePresence>
        {showMountainSheet && (
          <div
            id="mobile-mountain-sheet"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sky-950/60 backdrop-blur-md lg:hidden"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-sky-200 rounded-3xl p-5 shadow-2xl relative max-h-[90vh] overflow-y-auto border-4 border-white"
            >
              <button
                type="button"
                id="btn-close-mountain-sheet"
                onClick={() => setShowMountainSheet(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white text-sky-900 shadow-md border-2 border-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-4">
                <MountainClimbVisual
                  currentLevel={stats.currentLevel}
                  climber={settings.climber}
                  compact={false}
                  score={stats.score}
                  currentChallenge={stats.currentChallenge}
                  challengesPerLevel={CHALLENGES_PER_LEVEL}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowMountainSheet(false)}
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-white font-black rounded-2xl transition-all shadow-[0_4px_0_#059669] active:translate-y-1 active:shadow-none border-2 border-emerald-400 cursor-pointer text-base"
              >
                Back to Spelling
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
