import { StarAchievement, StarRarity, GameStats } from '../types';

export const STORAGE_KEY_STARS = 'spell_climb_owned_stars_v1';

export const ALL_STAR_ACHIEVEMENTS: StarAchievement[] = [
  {
    id: 'star_first_camp',
    name: 'Bronze Trail Star',
    tagalogName: 'Bituin ng Landas 🥉',
    icon: '⭐',
    category: 'trail',
    description: 'Brave the trail and successfully conquer Camp 1 basecamp trial.',
    requirement: 'Complete Camp 1 (Level 1)',
    rarity: 'bronze',
    sparkleColor: '#cd7f32',
    bgGradient: 'from-amber-700 via-amber-800 to-amber-950',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 1,
  },
  {
    id: 'star_flawless_streak',
    name: 'Golden Mastery Star',
    tagalogName: 'Gintong Bituin ng Karangalan 🌟',
    icon: '🌟',
    category: 'mastery',
    description: 'Demonstrate pristine orthography by spelling 5 words without a single mistake.',
    requirement: 'Reach a streak of 5 flawless words in a row',
    rarity: 'gold',
    sparkleColor: '#fbbf24',
    bgGradient: 'from-amber-400 via-yellow-500 to-amber-600',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 5,
  },
  {
    id: 'star_speed_meteor',
    name: 'Meteor Comet Star',
    tagalogName: 'Bulalakaw ng Bilis ☄️',
    icon: '⚡',
    category: 'speed',
    description: 'Dash through the terrain by spelling words at rapid speeds or in Time Attack mode.',
    requirement: 'Complete 3 words under high speed pressure',
    rarity: 'silver',
    sparkleColor: '#38bdf8',
    bgGradient: 'from-sky-400 via-cyan-500 to-blue-600',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 3,
  },
  {
    id: 'star_diamond_summit',
    name: 'Diamond Polaris Star',
    tagalogName: 'Bituin ng Tuktok 💎',
    icon: '💎',
    category: 'summit',
    description: 'Ascend through all 6 treacherous camps to stand atop the Summit of Mt. Apo.',
    requirement: 'Reach and conquer Summit Level 6',
    rarity: 'diamond',
    sparkleColor: '#a855f7',
    bgGradient: 'from-purple-500 via-indigo-600 to-sky-600',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 6,
  },
  {
    id: 'star_fire_streak',
    name: 'Blazing Nova Star',
    tagalogName: 'Bituin ng Apoy 🔥',
    icon: '🔥',
    category: 'trail',
    description: 'Keep your expedition embers burning with a multi-day daily training streak.',
    requirement: 'Achieve a 3-Day Daily Climber Streak',
    rarity: 'gold',
    sparkleColor: '#f97316',
    bgGradient: 'from-orange-500 via-amber-500 to-rose-600',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 3,
  },
  {
    id: 'star_iron_resolve',
    name: 'Iron Fortress Star',
    tagalogName: 'Bituin ng Katatagan 🛡️',
    icon: '🛡️',
    category: 'resilience',
    description: 'Outsmart tricky decoy letters and high-altitude mist twists without relying on hints.',
    requirement: 'Complete 5 stages with decoy letters using 0 hints',
    rarity: 'silver',
    sparkleColor: '#94a3b8',
    bgGradient: 'from-slate-600 via-zinc-700 to-slate-900',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 5,
  },
  {
    id: 'star_vocab_scholar',
    name: 'Tagalog Scholar Star',
    tagalogName: 'Bituin ng Dalubhasa 📚',
    icon: '📜',
    category: 'vocabulary',
    description: 'Master authentic Filipino words across animals, geography, food, and culture.',
    requirement: 'Spell 20 total Tagalog trial words correctly',
    rarity: 'gold',
    sparkleColor: '#10b981',
    bgGradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 20,
  },
  {
    id: 'star_cosmic_champion',
    name: 'Cosmic Summit Star',
    tagalogName: 'Bituin ng Kalawakan 🌌',
    icon: '🌌',
    category: 'summit',
    description: 'Gather unmatched expedition prestige by amassing an extraordinary score.',
    requirement: 'Score over 1,000 Expedition Points',
    rarity: 'cosmic',
    sparkleColor: '#ec4899',
    bgGradient: 'from-fuchsia-600 via-pink-600 to-purple-800',
    unlocked: false,
    currentProgress: 0,
    targetProgress: 1000,
  },
];

/**
 * Load list of owned star IDs from localStorage
 */
export function loadOwnedStarIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STARS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return ['star_first_camp']; // Default welcome trial star
}

/**
 * Save owned star IDs to localStorage
 */
export function saveOwnedStarIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_STARS, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore
  }
}

/**
 * Get enriched list of stars with current progress and unlock status
 */
export function getEnrichedStars(stats: GameStats, ownedIds: string[]): StarAchievement[] {
  const ownedSet = new Set(ownedIds);

  return ALL_STAR_ACHIEVEMENTS.map((star) => {
    let progress = 0;
    const isOwned = ownedSet.has(star.id);

    switch (star.id) {
      case 'star_first_camp':
        progress = stats.totalWordsCompleted >= 1 || stats.currentLevel > 1 ? 1 : 0;
        break;
      case 'star_flawless_streak':
        progress = Math.min(star.targetProgress, Math.max(stats.currentStreak, stats.bestStreak));
        break;
      case 'star_speed_meteor':
        progress = Math.min(star.targetProgress, stats.flawlessLevels);
        break;
      case 'star_diamond_summit':
        progress = Math.min(star.targetProgress, stats.currentLevel);
        break;
      case 'star_fire_streak':
        progress = Math.min(star.targetProgress, stats.dailyStreak?.currentStreak || 1);
        break;
      case 'star_iron_resolve':
        progress = Math.min(star.targetProgress, stats.flawlessLevels);
        break;
      case 'star_vocab_scholar':
        progress = Math.min(star.targetProgress, stats.totalWordsCompleted);
        break;
      case 'star_cosmic_champion':
        progress = Math.min(star.targetProgress, stats.score);
        break;
      default:
        progress = 0;
    }

    const shouldUnlock = isOwned || progress >= star.targetProgress;

    return {
      ...star,
      unlocked: shouldUnlock,
      currentProgress: Math.min(star.targetProgress, progress),
    };
  });
}

/**
 * Check if player has earned any new stars after completing a word/camp
 */
export function checkNewStarUnlocks(
  stats: GameStats,
  currentOwnedIds: string[]
): { newlyUnlocked: StarAchievement[]; updatedOwnedIds: string[] } {
  const currentSet = new Set(currentOwnedIds);
  const enriched = getEnrichedStars(stats, currentOwnedIds);
  const newlyUnlocked: StarAchievement[] = [];

  for (const star of enriched) {
    if (star.unlocked && !currentSet.has(star.id)) {
      newlyUnlocked.push(star);
      currentSet.add(star.id);
    }
  }

  const updatedOwnedIds = Array.from(currentSet);
  if (newlyUnlocked.length > 0) {
    saveOwnedStarIds(updatedOwnedIds);
  }

  return { newlyUnlocked, updatedOwnedIds };
}

export function getRarityBadge(rarity: StarRarity): {
  badgeColor: string;
  borderColor: string;
  glowColor: string;
  label: string;
} {
  switch (rarity) {
    case 'bronze':
      return {
        badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
        borderColor: 'border-amber-400',
        glowColor: 'shadow-[0_0_12px_rgba(217,119,6,0.35)]',
        label: 'Bronze Trial',
      };
    case 'silver':
      return {
        badgeColor: 'bg-slate-100 text-slate-800 border-slate-300',
        borderColor: 'border-slate-400',
        glowColor: 'shadow-[0_0_12px_rgba(148,163,184,0.4)]',
        label: 'Silver Expedition',
      };
    case 'gold':
      return {
        badgeColor: 'bg-yellow-100 text-yellow-950 border-yellow-400',
        borderColor: 'border-yellow-400',
        glowColor: 'shadow-[0_0_16px_rgba(245,158,11,0.5)]',
        label: 'Gold Mastery',
      };
    case 'diamond':
      return {
        badgeColor: 'bg-cyan-100 text-cyan-950 border-cyan-300',
        borderColor: 'border-cyan-400',
        glowColor: 'shadow-[0_0_18px_rgba(6,182,212,0.6)]',
        label: 'Diamond Summit',
      };
    case 'cosmic':
      return {
        badgeColor: 'bg-fuchsia-100 text-fuchsia-950 border-fuchsia-300',
        borderColor: 'border-fuchsia-400',
        glowColor: 'shadow-[0_0_20px_rgba(217,70,239,0.6)]',
        label: 'Cosmic Legend',
      };
  }
}
