import { COUNTRIES_LIST } from '../data/leaderboard';
import { LeaderboardCountry } from '../types';

export interface DetectedGeoCountry {
  countryCode: string;
  countryName: string;
  countryFlag: string;
}

/**
 * Map country code (e.g. 'NG', 'US', 'GB') to flag emoji
 */
export function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

/**
 * Finds country metadata from COUNTRIES_LIST or creates a fallback entry
 */
export function findCountryByCode(code: string): LeaderboardCountry {
  const upper = code.toUpperCase();
  const found = COUNTRIES_LIST.find((c) => c.code.toUpperCase() === upper);
  if (found) return found;

  // Attempt to resolve flag dynamically
  const flag = getFlagEmoji(upper);
  return {
    code: upper,
    name: upper,
    flag: flag || '🏳️',
  };
}

/**
 * Detect the country of the player accessing the game:
 * 1. Uses client-side IP-free geolocation & timezone heuristics (Intl.DateTimeFormat)
 * 2. Uses quick public IP location lookup (ipapi / cloudflare trace / ip-api) with instant fallback
 * 3. Defaults to Nigeria ('NG') if undetected
 */
export async function detectPlayerCountry(): Promise<DetectedGeoCountry> {
  // Check if player previously saved country in localStorage
  try {
    const saved = localStorage.getItem('spellclimb_detected_country');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.countryCode) {
        return parsed;
      }
    }
  } catch {
    // Ignore
  }

  // Heuristic 1: Timezone to Country approximation
  let timezoneGuess: string | null = null;
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone) {
      if (timeZone.includes('Lagos') || timeZone.includes('Africa/Lagos')) {
        timezoneGuess = 'NG';
      } else if (timeZone.includes('Manila')) {
        timezoneGuess = 'PH';
      } else if (timeZone.includes('Kathmandu')) {
        timezoneGuess = 'NP';
      } else if (timeZone.includes('Tokyo')) {
        timezoneGuess = 'JP';
      } else if (timeZone.includes('London')) {
        timezoneGuess = 'GB';
      } else if (timeZone.includes('Paris')) {
        timezoneGuess = 'FR';
      } else if (timeZone.includes('Berlin')) {
        timezoneGuess = 'DE';
      } else if (timeZone.includes('Zurich')) {
        timezoneGuess = 'CH';
      } else if (timeZone.includes('Toronto') || timeZone.includes('Vancouver')) {
        timezoneGuess = 'CA';
      } else if (timeZone.includes('New_York') || timeZone.includes('Chicago') || timeZone.includes('Los_Angeles')) {
        timezoneGuess = 'US';
      } else if (timeZone.includes('Nairobi')) {
        timezoneGuess = 'KE';
      } else if (timeZone.includes('Sydney') || timeZone.includes('Melbourne')) {
        timezoneGuess = 'AU';
      } else if (timeZone.includes('Sao_Paulo')) {
        timezoneGuess = 'BR';
      }
    }
  } catch {
    // Ignore
  }

  // Network check with fast timeout (1500ms max)
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500);

  let detectedCode = timezoneGuess;

  try {
    // Free, CORS-friendly IP geolocation API
    const res = await fetch('https://ipapi.co/json/', {
      signal: controller.signal,
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.country_code) {
        detectedCode = data.country_code;
      }
    }
  } catch {
    // Fallback: Check if timezone guess exists
  } finally {
    clearTimeout(timeoutId);
  }

  // Final fallback is Nigeria ('NG') as requested by user
  const finalCode = (detectedCode || 'NG').toUpperCase();
  const countryMeta = findCountryByCode(finalCode);

  const result: DetectedGeoCountry = {
    countryCode: countryMeta.code,
    countryName: countryMeta.name,
    countryFlag: countryMeta.flag,
  };

  try {
    localStorage.setItem('spellclimb_detected_country', JSON.stringify(result));
  } catch {
    // Ignore
  }

  return result;
}
