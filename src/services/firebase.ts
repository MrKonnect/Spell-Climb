import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, GameStats } from '../types';

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with custom database ID if provided in config
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Critical constraint: Validate Firestore connection once on startup
export async function validateFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore is currently running offline or unavailable.');
    }
    return false;
  }
}

export interface GamerRecord {
  phoneNumber: string;
  name: string;
  username: string;
  countryCode: string;
  countryName: string;
  countryFlag: string;
  gender: string;
  age: number;
  climber: string;
  highScore: number;
  highestCamp: string;
  totalWordsCompleted: number;
  currentStreak: number;
  bestStreak: number;
  flawlessLevels: number;
  storedWordsCount: number;
  createdAt: string;
  lastActiveAt: string;
}

// Clean phone numbers: normalize to numbers and optional '+'
export function normalizePhoneNumber(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d+]/g, '');
  return digits;
}

/**
 * Register or update a gamer using their Phone Number and Name.
 * Stored in /users/{normalizedPhone} for fast direct key lookup,
 * with fallback querying by name and phone number.
 */
export async function registerOrUpdateGamer(params: {
  phoneNumber: string;
  name: string;
  countryCode?: string;
  countryName?: string;
  countryFlag?: string;
  gender?: string;
  age?: number;
  climber?: string;
  stats?: Partial<GameStats>;
}): Promise<GamerRecord> {
  const normPhone = normalizePhoneNumber(params.phoneNumber);
  if (!normPhone) {
    throw new Error('Please provide a valid phone number.');
  }
  const cleanName = params.name.trim();
  if (!cleanName) {
    throw new Error('Please enter your name.');
  }

  const userDocRef = doc(db, 'users', normPhone);
  const existingSnap = await getDoc(userDocRef);

  const now = new Date().toISOString();

  let existingData: Partial<GamerRecord> = {};
  if (existingSnap.exists()) {
    existingData = existingSnap.data() as GamerRecord;
  }

  const gamer: GamerRecord = {
    phoneNumber: normPhone,
    name: cleanName,
    username: existingData.username || cleanName,
    countryCode: params.countryCode || existingData.countryCode || 'NG',
    countryName: params.countryName || existingData.countryName || 'Nigeria',
    countryFlag: params.countryFlag || existingData.countryFlag || '🇳🇬',
    gender: params.gender || existingData.gender || 'non-binary',
    age: params.age ?? existingData.age ?? 10,
    climber: params.climber || existingData.climber || 'fox',
    highScore: Math.max(existingData.highScore || 0, params.stats?.highScore || params.stats?.score || 0),
    highestCamp: existingData.highestCamp || 'Base Camp (1,000m)',
    totalWordsCompleted: Math.max(
      existingData.totalWordsCompleted || 0,
      params.stats?.totalWordsCompleted || 0
    ),
    currentStreak: params.stats?.currentStreak ?? existingData.currentStreak ?? 0,
    bestStreak: Math.max(existingData.bestStreak || 0, params.stats?.bestStreak || 0),
    flawlessLevels: Math.max(existingData.flawlessLevels || 0, params.stats?.flawlessLevels || 0),
    storedWordsCount: params.stats?.storedWordsCount ?? existingData.storedWordsCount ?? 0,
    createdAt: existingData.createdAt || now,
    lastActiveAt: now,
  };

  await setDoc(userDocRef, gamer, { merge: true });

  // Also sync user stats in /stats/{normPhone}
  if (params.stats) {
    const statsDocRef = doc(db, 'stats', normPhone);
    await setDoc(
      statsDocRef,
      {
        phoneNumber: normPhone,
        score: params.stats.score || 0,
        highScore: gamer.highScore,
        currentLevel: params.stats.currentLevel || 1,
        totalWordsCompleted: gamer.totalWordsCompleted,
        flawlessLevels: gamer.flawlessLevels,
        currentStreak: gamer.currentStreak,
        bestStreak: gamer.bestStreak,
        totalTimeSeconds: params.stats.totalTimeSeconds || 0,
        hintsUsedTotal: params.stats.hintsUsedTotal || 0,
        updatedAt: now,
      },
      { merge: true }
    );
  }

  return gamer;
}

/**
 * Query gamer profile by phone number and name as requested:
 * "Store the phone number and use the phone number and the name as the database storage to query the user information"
 */
export async function queryGamerByPhoneAndName(
  phoneNumber: string,
  name?: string
): Promise<GamerRecord | null> {
  const normPhone = normalizePhoneNumber(phoneNumber);
  if (!normPhone) return null;

  // 1. First direct lookup by phone doc key
  const userDocRef = doc(db, 'users', normPhone);
  const snap = await getDoc(userDocRef);

  if (snap.exists()) {
    const data = snap.data() as GamerRecord;
    // If name is also provided for validation, check (case-insensitive substring or match)
    if (name && name.trim()) {
      const qName = name.trim().toLowerCase();
      const existingName = (data.name || data.username || '').toLowerCase();
      if (!existingName.includes(qName) && !qName.includes(existingName)) {
        // Continue to check query
      } else {
        return data;
      }
    } else {
      return data;
    }
  }

  // 2. Query collection where phoneNumber == normPhone
  try {
    const usersCol = collection(db, 'users');
    let q = query(usersCol, where('phoneNumber', '==', normPhone));
    const querySnap = await getDocs(q);

    if (!querySnap.empty) {
      const firstDoc = querySnap.docs[0].data() as GamerRecord;
      return firstDoc;
    }
  } catch (err) {
    console.error('Error querying gamer by phone:', err);
  }

  // 3. Query collection by name if phone not found or name given
  if (name && name.trim()) {
    try {
      const usersCol = collection(db, 'users');
      const q = query(usersCol, where('name', '==', name.trim()));
      const nameSnap = await getDocs(q);
      if (!nameSnap.empty) {
        return nameSnap.docs[0].data() as GamerRecord;
      }
    } catch (err) {
      console.error('Error querying gamer by name:', err);
    }
  }

  return null;
}

/**
 * Save current game progress for logged in player
 */
export async function syncGamerProgress(
  phoneNumber: string,
  stats: GameStats,
  profile?: UserProfile
): Promise<void> {
  const normPhone = normalizePhoneNumber(phoneNumber);
  if (!normPhone) return;

  try {
    const userDocRef = doc(db, 'users', normPhone);
    const updatePayload: Partial<GamerRecord> = {
      highScore: stats.highScore,
      totalWordsCompleted: stats.totalWordsCompleted,
      currentStreak: stats.currentStreak,
      bestStreak: stats.bestStreak,
      flawlessLevels: stats.flawlessLevels,
      storedWordsCount: stats.storedWordsCount || 0,
      lastActiveAt: new Date().toISOString(),
    };

    if (profile?.username) updatePayload.username = profile.username;
    if (profile?.countryCode) updatePayload.countryCode = profile.countryCode;
    if (profile?.countryName) updatePayload.countryName = profile.countryName;
    if (profile?.countryFlag) updatePayload.countryFlag = profile.countryFlag;

    await setDoc(userDocRef, updatePayload, { merge: true });

    const statsDocRef = doc(db, 'stats', normPhone);
    await setDoc(
      statsDocRef,
      {
        phoneNumber: normPhone,
        score: stats.score,
        highScore: stats.highScore,
        currentLevel: stats.currentLevel,
        totalWordsCompleted: stats.totalWordsCompleted,
        flawlessLevels: stats.flawlessLevels,
        currentStreak: stats.currentStreak,
        bestStreak: stats.bestStreak,
        totalTimeSeconds: stats.totalTimeSeconds,
        hintsUsedTotal: stats.hintsUsedTotal,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (e) {
    console.warn('Failed to sync gamer progress to Firestore:', e);
  }
}
