import { DifficultyMode, StageTwist } from '../types';

export const DIFFICULTY_DETAILS: Record<
  DifficultyMode,
  {
    name: string;
    label: string;
    icon: string;
    badgeColor: string;
    description: string;
    features: string[];
    baseDecoys: number;
    defaultHints: number;
    timerSeconds: number;
  }
> = {
  novice: {
    name: 'Novice',
    label: 'Novice Explorer',
    icon: '🌱',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    description: 'Perfect for learning & cozy spelling adventure.',
    features: ['Exact scrambled letters (no decoys)', '3 hints per challenge', 'Full keyboard highlights'],
    baseDecoys: 0,
    defaultHints: 3,
    timerSeconds: 45,
  },
  amateur: {
    name: 'Amateur',
    label: 'Amateur Climber',
    icon: '🧗',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    description: 'Balanced challenge with deceptive decoy letters.',
    features: ['+1 to +2 decoy letters in pool', '2 hints per challenge', 'Twist modifiers on higher stages'],
    baseDecoys: 1,
    defaultHints: 2,
    timerSeconds: 35,
  },
  pro: {
    name: 'Pro',
    label: 'Pro Mountaineer',
    icon: '🏔️',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    description: 'Hardcore ascent with dense decoys & tricky twists!',
    features: ['+2 to +4 decoy letters in pool', '1 hint only', 'Summit boss trials & tight timer (25s)'],
    baseDecoys: 2,
    defaultHints: 1,
    timerSeconds: 25,
  },
};

// Returns the specific stage twist configuration based on level, challenge (1-5), and difficulty
export function getStageTwist(
  level: number,
  challenge: number,
  difficulty: DifficultyMode
): StageTwist {
  const baseDecoys = DIFFICULTY_DETAILS[difficulty].baseDecoys;
  const maxHints = DIFFICULTY_DETAILS[difficulty].defaultHints;

  if (difficulty === 'novice') {
    if (challenge === 5) {
      return {
        title: 'Camp Milestone',
        description: 'Final word to conquer this altitude camp!',
        icon: '🏆',
        decoysCount: 0,
        maxHints: 3,
        isSummitBoss: true,
      };
    }
    return {
      title: `Trail Stage ${challenge}`,
      description: 'Find all matching letters in the tray.',
      icon: '🌿',
      decoysCount: 0,
      maxHints: 3,
    };
  }

  if (difficulty === 'amateur') {
    switch (challenge) {
      case 1:
        return {
          title: 'Gentle Slope',
          description: 'Warm-up challenge with 1 decoy letter in the tray.',
          icon: '🏕️',
          decoysCount: baseDecoys, // 1
          maxHints: 2,
        };
      case 2:
        return {
          title: 'Gusty Ridge',
          description: 'Wind brings +1 extra decoy letter into your tile tray.',
          icon: '💨',
          decoysCount: baseDecoys, // 1
          maxHints: 2,
        };
      case 3:
        return {
          title: 'Rockfall Pass',
          description: 'Watch out for deceptive vowel traps & 2 decoy letters.',
          icon: '🪨',
          decoysCount: baseDecoys + 1, // 2
          maxHints: 2,
        };
      case 4:
        return {
          title: 'Glacier Crevasse',
          description: 'Cold scramble! 2 tricky decoy letters added to pool.',
          icon: '❄️',
          decoysCount: baseDecoys + 1, // 2
          maxHints: 1,
        };
      case 5:
      default:
        return {
          title: 'Camp Summit Boss Trial',
          description: 'Final ascent! 2 deceptive decoys & +25 bonus points!',
          icon: '⛰️',
          decoysCount: baseDecoys + 1, // 2
          maxHints: 1,
          isSummitBoss: true,
        };
    }
  }

  // PRO Mode
  switch (challenge) {
    case 1:
      return {
        title: 'High-Altitude Ridge',
        description: 'Pro start with 2 deceptive decoy letters.',
        icon: '🧗‍♂️',
        decoysCount: 2,
        maxHints: 1,
      };
    case 2:
      return {
        title: 'Blizzard Gale',
        description: 'Heavy snowfall brings 3 deceptive decoy tiles.',
        icon: '🌨️',
        decoysCount: 3,
        maxHints: 1,
      };
    case 3:
      return {
        title: 'Razor Edge Pass',
        description: 'Intense phonetic traps with 3 decoys & only 1 hint.',
        icon: '⚡',
        decoysCount: 3,
        maxHints: 1,
      };
    case 4:
      return {
        title: 'Icefall Traverse',
        description: 'Severe weather! 4 decoy tiles confuse your spelling.',
        icon: '🧊',
        decoysCount: 4,
        maxHints: 1,
      };
    case 5:
    default:
      return {
        title: 'Summit Apex Boss Trial',
        description: 'Extreme summit climb with 4 deceptive decoys & mega score bonus!',
        icon: '👑',
        decoysCount: 4,
        maxHints: 1,
        isSummitBoss: true,
      };
  }
}

// Generate smart decoy letters that blend deceptively with the target word
export function generateDecoyLetters(targetWord: string, count: number): string[] {
  if (count <= 0) return [];

  const wordUpper = targetWord.toUpperCase();
  const wordLetters = new Set(wordUpper.split(''));
  
  // Frequent confusing pairs
  const phoneticPairs: Record<string, string[]> = {
    A: ['E', 'O', 'U'],
    E: ['A', 'I', 'Y'],
    I: ['E', 'Y', 'O'],
    O: ['U', 'A', 'E'],
    U: ['O', 'A', 'W'],
    C: ['K', 'S', 'G'],
    K: ['C', 'Q', 'X'],
    S: ['C', 'Z', 'X'],
    Z: ['S', 'X'],
    P: ['B', 'D', 'T'],
    B: ['P', 'D', 'V'],
    D: ['B', 'T', 'P'],
    T: ['D', 'P', 'K'],
    M: ['N', 'W'],
    N: ['M', 'H'],
    R: ['L', 'P'],
    L: ['R', 'I', 'T'],
    F: ['V', 'P', 'H'],
    V: ['F', 'B', 'W'],
  };

  const candidatePool: string[] = [];

  // Seed candidates based on target word letters
  for (const char of wordUpper) {
    if (phoneticPairs[char]) {
      candidatePool.push(...phoneticPairs[char]);
    }
  }

  // Common high-frequency English consonants and vowels to fallback on
  const generalAlphabet = 'EARIOTNSLCUDPMHGBFYWKVXZJQ'.split('');
  candidatePool.push(...generalAlphabet);

  const decoys: string[] = [];
  const chosenSet = new Set<string>();

  for (const candidate of candidatePool) {
    if (decoys.length >= count) break;
    // Prefer letters not heavily saturated already
    if (!chosenSet.has(candidate)) {
      chosenSet.add(candidate);
      decoys.push(candidate);
    }
  }

  // If still need more, fill randomly
  while (decoys.length < count) {
    const randomChar = String.fromCharCode(65 + Math.floor(Math.random() * 26));
    decoys.push(randomChar);
  }

  return decoys.slice(0, count);
}
