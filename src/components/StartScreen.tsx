import React, { useRef } from 'react';
import { motion } from 'motion/react';
import {
  Play,
  Sparkles,
  Timer,
  Heart,
  Trophy,
  Check,
  Upload,
  Trash2,
  User,
  Shield,
  Zap,
  Flame,
  Calendar,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Globe,
  Wind,
  Trees,
  Star,
  Package,
  Database,
  Phone,
} from 'lucide-react';
import { ClimberCharacter, DifficultyMode, GenderOption, GameSettings, DailyStreakInfo, AmbientSoundType } from '../types';
import { ClimberAvatar, CLIMBER_DETAILS } from './ClimberAvatar';
import { DIFFICULTY_DETAILS } from '../utils/difficulty';
import { ProfileAvatar } from './ProfileAvatar';
import { COUNTRIES_LIST } from '../data/leaderboard';

interface StartScreenProps {
  settings: GameSettings;
  highScore: number;
  dailyStreak?: DailyStreakInfo;
  onOpenDailyStreak?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenStars?: () => void;
  onOpenStorage?: () => void;
  onOpenAuthModal?: () => void;
  storedWordsCount?: number;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onStartGame: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  settings,
  highScore,
  dailyStreak,
  onOpenDailyStreak,
  onOpenLeaderboard,
  onOpenStars,
  onOpenStorage,
  onOpenAuthModal,
  storedWordsCount = 0,
  onUpdateSettings,
  onStartGame,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const climbers: ClimberCharacter[] = ['fox', 'bear', 'rabbit', 'hiker'];

  const profile = settings.profile || {
    username: 'Trailblazer',
    gender: 'non-binary',
    age: 10,
    countryCode: 'NG',
    countryName: 'Nigeria',
    countryFlag: '🇳🇬',
  };

  const currentStreak = dailyStreak?.currentStreak || 1;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({
          profile: {
            ...profile,
            avatarUrl: reader.result,
          },
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    onUpdateSettings({
      profile: {
        ...profile,
        avatarUrl: undefined,
      },
    });
  };

  const handleUpdateUsername = (name: string) => {
    onUpdateSettings({
      profile: {
        ...profile,
        username: name,
      },
    });
  };

  const handleUpdateGender = (gender: GenderOption) => {
    onUpdateSettings({
      profile: {
        ...profile,
        gender,
      },
    });
  };

  const handleUpdateAge = (age: number) => {
    onUpdateSettings({
      profile: {
        ...profile,
        age: Math.max(4, Math.min(120, age)),
      },
    });
  };

  const handleUpdateCountry = (code: string) => {
    const sel = COUNTRIES_LIST.find((c) => c.code === code) || {
      code: 'NG',
      name: 'Nigeria',
      flag: '🇳🇬',
    };
    onUpdateSettings({
      profile: {
        ...profile,
        countryCode: sel.code,
        countryName: sel.name,
        countryFlag: sel.flag,
      },
    });
  };

  const handleSelectDifficulty = (difficulty: DifficultyMode) => {
    onUpdateSettings({ difficulty });
  };

  return (
    <div
      id="start-screen"
      className="min-h-screen w-full bg-sky-200 flex items-center justify-center p-3 sm:p-6 font-sans py-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl bg-white/75 backdrop-blur-md rounded-3xl p-5 sm:p-8 shadow-2xl border-4 border-white relative overflow-hidden"
      >
        {/* Brand Banner */}
        <div className="text-center mb-6">
          <motion.div
            className="inline-flex items-center gap-2 bg-white text-sky-800 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 border-2 border-sky-100 shadow-xs"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>Spelling Expedition Game</span>
          </motion.div>

          <h1 className="text-3xl sm:text-5xl font-black text-sky-950 tracking-tight leading-tight">
            Spell Climb ⛰️
          </h1>
          <p className="text-xs sm:text-sm text-sky-900/80 font-bold mt-1 max-w-md mx-auto">
            Solve progressive scrambled word puzzles, dodge decoy letters, and conquer the 6,000m summit!
          </p>
        </div>

        {/* SECTION 1: Player Onboarding & Profile Info */}
        <div className="bg-white/85 border-2 border-white rounded-2xl p-4 sm:p-5 mb-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <h2 className="text-xs font-black uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
              <User className="w-4 h-4 text-sky-600" />
              <span>1. Player Profile Setup</span>
            </h2>
            <div className="flex items-center gap-2">
              {onOpenAuthModal && (
                <button
                  type="button"
                  id="btn-start-cloud-db"
                  onClick={onOpenAuthModal}
                  className="px-2.5 py-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-[11px] font-black flex items-center gap-1.5 shadow-xs cursor-pointer border border-emerald-400 active:scale-95 transition-all"
                  title="Sign up with phone number & name to query and store user database info"
                >
                  <Database className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {profile.phoneNumber ? `Synced: ${profile.phoneNumber}` : 'Cloud DB Sign Up / Query'}
                  </span>
                </button>
              )}
              <span className="text-[10px] bg-sky-100 text-sky-800 font-extrabold px-2 py-0.5 rounded-full">
                {profile.phoneNumber ? 'Verified Gamer ☁️' : 'Local / Guest'}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Avatar & Photo Upload */}
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <ProfileAvatar
                profile={profile}
                fallbackClimber={settings.climber}
                size="lg"
                showBadge
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  id="btn-start-upload-photo"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-[11px] font-black flex items-center gap-1 shadow-xs cursor-pointer"
                  title="Upload profile picture"
                >
                  <Upload className="w-3 h-3" />
                  <span>{profile.avatarUrl ? 'Change' : 'Photo'}</span>
                </button>

                {profile.avatarUrl && (
                  <button
                    type="button"
                    id="btn-start-remove-photo"
                    onClick={handleRemovePhoto}
                    className="p-1 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-[11px] font-bold cursor-pointer"
                    title="Remove custom photo"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>

            {/* Username, Country, Gender, Age Fields */}
            <div className="w-full flex-1 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-sky-900 mb-1">
                    Explorer Username
                  </label>
                  <input
                    type="text"
                    id="input-username"
                    value={profile.username}
                    onChange={(e) => handleUpdateUsername(e.target.value)}
                    placeholder="e.g. AlpineAlex"
                    maxLength={18}
                    className="w-full px-3 py-2 bg-sky-50/70 border-2 border-sky-200 focus:border-sky-500 rounded-xl text-xs sm:text-sm font-black text-sky-950 focus:outline-none shadow-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-sky-900 mb-1 flex items-center justify-between">
                    <span>Country (Flag)</span>
                    <span className="text-[10px] text-emerald-800 font-extrabold bg-emerald-100 px-1.5 py-0.5 rounded-sm">
                      Default: 🇳🇬 NG
                    </span>
                  </label>
                  <select
                    id="select-start-country"
                    value={profile.countryCode || 'NG'}
                    onChange={(e) => handleUpdateCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-sky-50/70 border-2 border-sky-200 focus:border-sky-500 rounded-xl text-xs sm:text-sm font-black text-sky-950 focus:outline-none shadow-xs cursor-pointer"
                  >
                    {COUNTRIES_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Gender */}
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-sky-900 mb-1">
                    Gender
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'male', label: 'Male ♂' },
                        { id: 'female', label: 'Female ♀' },
                        { id: 'non-binary', label: 'Other 🌟' },
                      ] as const
                    ).map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        id={`btn-start-gender-${g.id}`}
                        onClick={() => handleUpdateGender(g.id)}
                        className={`py-1.5 px-1 text-center text-[11px] font-black rounded-lg border-2 transition-all cursor-pointer ${
                          profile.gender === g.id
                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                            : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-50'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Age */}
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-sky-900 mb-1">
                    Age
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleUpdateAge(Number(profile.age) - 1)}
                      className="w-8 h-8 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-sm flex items-center justify-center border border-sky-200 cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      id="input-age"
                      min={4}
                      max={120}
                      value={profile.age}
                      onChange={(e) => handleUpdateAge(Number(e.target.value))}
                      className="w-14 text-center py-1 bg-white border-2 border-sky-200 rounded-lg text-xs font-black text-sky-950 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateAge(Number(profile.age) + 1)}
                      className="w-8 h-8 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-sm flex items-center justify-center border border-sky-200 cursor-pointer"
                    >
                      +
                    </button>
                    <span className="text-[10px] text-sky-800 font-bold ml-1">years old</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Difficulty Selection (Novice, Amateur, Pro) */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-black uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>2. Select Expedition Difficulty & Twist</span>
            </label>
            <span className="text-[10px] text-sky-800 font-extrabold">Stages escalate as you climb</span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {(['novice', 'amateur', 'pro'] as DifficultyMode[]).map((mode) => {
              const details = DIFFICULTY_DETAILS[mode];
              const isSelected = settings.difficulty === mode;

              return (
                <button
                  key={mode}
                  type="button"
                  id={`btn-start-difficulty-${mode}`}
                  onClick={() => handleSelectDifficulty(mode)}
                  className={`p-3 rounded-2xl border-3 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                    isSelected
                      ? `${details.badgeColor} border-current shadow-[0_4px_0_rgba(0,0,0,0.15)] scale-[1.03] ring-2 ring-sky-400 font-black`
                      : 'bg-white/80 text-slate-700 border-white hover:bg-white opacity-85'
                  }`}
                >
                  <span className="text-2xl mb-1">{details.icon}</span>
                  <div className="text-xs sm:text-sm font-black tracking-tight">{details.name}</div>
                  <div className="text-[10px] font-bold mt-1 opacity-80">
                    {mode === 'novice' && 'Clean Tiles • 3 Hints'}
                    {mode === 'amateur' && '+1-2 Decoys • Stage Twists'}
                    {mode === 'pro' && '+2-4 Decoys • Hardcore Boss'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Description of current difficulty */}
          <div className="mt-2.5 bg-white/90 border border-sky-200 rounded-xl p-2.5 text-xs text-sky-950 font-medium shadow-2xs flex items-center gap-2">
            <span className="text-base">{DIFFICULTY_DETAILS[settings.difficulty || 'novice'].icon}</span>
            <div>
              <strong className="font-black text-sky-900">
                {DIFFICULTY_DETAILS[settings.difficulty || 'novice'].label}:
              </strong>{' '}
              {DIFFICULTY_DETAILS[settings.difficulty || 'novice'].description}
            </div>
          </div>
        </div>

        {/* SECTION 3: Mascot Selector */}
        <div className="mb-5">
          <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-2">
            3. Choose Your Climber Companion
          </label>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {climbers.map((c) => {
              const isSelected = settings.climber === c;
              const details = CLIMBER_DETAILS[c];

              return (
                <button
                  key={c}
                  type="button"
                  id={`btn-select-climber-${c}`}
                  onClick={() => onUpdateSettings({ climber: c })}
                  className={`p-2 sm:p-2.5 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer border-3 ${
                    isSelected
                      ? 'bg-amber-300 border-white shadow-[0_4px_0_#d97706] scale-105'
                      : 'bg-white/80 border-white hover:bg-white opacity-80'
                  }`}
                >
                  <ClimberAvatar character={c} mood={isSelected ? 'celebrating' : 'idle'} size="sm" />
                  <span className="text-xs font-black text-sky-950 mt-1">{details.name}</span>
                  <span className="text-[9px] text-sky-800/70 font-bold hidden sm:inline">
                    {details.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 4: Game Pace (Relaxed vs Timer) */}
        <div className="mb-6">
          <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-2">
            4. Select Expedition Pace
          </label>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <button
              type="button"
              id="btn-mode-relaxed"
              onClick={() => onUpdateSettings({ timerMode: false })}
              className={`p-2.5 sm:p-3 rounded-2xl border-3 flex items-center gap-2.5 transition-all cursor-pointer ${
                !settings.timerMode
                  ? 'bg-white border-white shadow-[0_4px_0_#bae6fd]'
                  : 'bg-white/50 border-white/60 opacity-60 hover:opacity-80'
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4 fill-sky-200" />
              </div>
              <div className="text-left">
                <div className="text-xs font-black text-sky-950 flex items-center gap-1">
                  <span>Relaxed Mode</span>
                  {!settings.timerMode && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />}
                </div>
                <div className="text-[10px] text-sky-800/70 font-bold">No timer • Infinite attempts</div>
              </div>
            </button>

            <button
              type="button"
              id="btn-mode-timer"
              onClick={() => onUpdateSettings({ timerMode: true })}
              className={`p-2.5 sm:p-3 rounded-2xl border-3 flex items-center gap-2.5 transition-all cursor-pointer ${
                settings.timerMode
                  ? 'bg-white border-white shadow-[0_4px_0_#bae6fd]'
                  : 'bg-white/50 border-white/60 opacity-60 hover:opacity-80'
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Timer className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-black text-sky-950 flex items-center gap-1">
                  <span>Timer Attack</span>
                  {settings.timerMode && <Check className="w-3.5 h-3.5 text-amber-600 stroke-[3]" />}
                </div>
                <div className="text-[10px] text-sky-800/70 font-bold">Fast speed bonus points</div>
              </div>
            </button>
          </div>
        </div>

        {/* SECTION 5: Audio, Voice & Mountain Atmosphere Settings */}
        <div className="mb-6">
          <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-2">
            5. Audio, Voice & Mountain Atmosphere
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
            {/* Tagalog Voice Toggle (Default Off) */}
            <button
              type="button"
              id="btn-start-toggle-speech"
              onClick={() => onUpdateSettings({ speechEnabled: !settings.speechEnabled })}
              className={`p-2.5 sm:p-3 rounded-2xl border-3 flex items-center gap-2.5 transition-all cursor-pointer ${
                settings.speechEnabled
                  ? 'bg-emerald-50 border-emerald-300 shadow-[0_4px_0_#6ee7b7]'
                  : 'bg-white/60 border-white/60 hover:bg-white/80'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  settings.speechEnabled ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {settings.speechEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </div>
              <div className="text-left">
                <div className="text-xs font-black text-sky-950 flex items-center gap-1">
                  <span>Tagalog Voice 🇵🇭</span>
                  {settings.speechEnabled ? (
                    <span className="text-[10px] bg-emerald-200 text-emerald-800 font-extrabold px-1.5 py-0.2 rounded-md">
                      ON
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-200 text-slate-600 font-extrabold px-1.5 py-0.2 rounded-md">
                      OFF
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-sky-800/70 font-bold">
                  {settings.speechEnabled ? 'Tagalog pronunciation active' : 'Toggle on before pronouncing'}
                </div>
              </div>
            </button>

            {/* Sound FX Toggle */}
            <button
              type="button"
              id="btn-start-toggle-sound"
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`p-2.5 sm:p-3 rounded-2xl border-3 flex items-center gap-2.5 transition-all cursor-pointer ${
                settings.soundEnabled
                  ? 'bg-white border-white shadow-[0_4px_0_#bae6fd]'
                  : 'bg-white/50 border-white/60 opacity-60 hover:opacity-80'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  settings.soundEnabled ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </div>
              <div className="text-left">
                <div className="text-xs font-black text-sky-950 flex items-center gap-1">
                  <span>Sound Effects</span>
                  {settings.soundEnabled ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                  ) : (
                    <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-1 rounded">MUTED</span>
                  )}
                </div>
                <div className="text-[10px] text-sky-800/70 font-bold">Pop, bells, climbing fanfare</div>
              </div>
            </button>

            {/* Ambient Mountain Atmosphere Toggle */}
            <button
              type="button"
              id="btn-start-toggle-ambient"
              onClick={() => onUpdateSettings({ ambientSoundEnabled: !settings.ambientSoundEnabled })}
              className={`p-2.5 sm:p-3 rounded-2xl border-3 flex items-center gap-2.5 transition-all cursor-pointer ${
                settings.ambientSoundEnabled
                  ? 'bg-indigo-50 border-indigo-300 shadow-[0_4px_0_#a5b4fc]'
                  : 'bg-white/60 border-white/60 hover:bg-white/80'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  settings.ambientSoundEnabled ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {settings.ambientSoundType === 'wind' ? (
                  <Wind className="w-4 h-4 text-indigo-700 animate-pulse" />
                ) : (
                  <Trees className="w-4 h-4 text-emerald-700" />
                )}
              </div>
              <div className="text-left">
                <div className="text-xs font-black text-sky-950 flex items-center gap-1">
                  <span>Atmosphere 🏔️</span>
                  {settings.ambientSoundEnabled ? (
                    <span className="text-[10px] bg-indigo-200 text-indigo-800 font-extrabold px-1.5 py-0.2 rounded-md">
                      ON
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-200 text-slate-600 font-extrabold px-1.5 py-0.2 rounded-md">
                      OFF
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-sky-800/70 font-bold">
                  {settings.ambientSoundEnabled
                    ? settings.ambientSoundType === 'wind'
                      ? 'Mountain Wind active'
                      : 'Alpine Nature active'
                    : 'Wind & nature sounds off'}
                </div>
              </div>
            </button>
          </div>

          {/* Atmosphere Mode Selector (When Ambient Sound is ON) */}
          {settings.ambientSoundEnabled && (
            <div className="mt-2.5 p-2.5 bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Ambient Sound Atmosphere:</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  id="btn-ambient-type-wind"
                  onClick={() => onUpdateSettings({ ambientSoundType: 'wind' })}
                  className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    settings.ambientSoundType === 'wind'
                      ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                      : 'bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-100/50'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" />
                  <span>Mountain Wind 💨</span>
                </button>

                <button
                  type="button"
                  id="btn-ambient-type-nature"
                  onClick={() => onUpdateSettings({ ambientSoundType: 'nature' })}
                  className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                    settings.ambientSoundType === 'nature'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-white text-emerald-900 border-emerald-200 hover:bg-emerald-100/50'
                  }`}
                >
                  <Trees className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Alpine Nature 🌲🐦</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* High score pill, Daily Streak Pill, World Leaderboard & Start Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {highScore > 0 && (
              <div className="flex items-center gap-1.5 bg-white border-2 border-white px-3 py-2 rounded-xl text-xs font-black text-sky-950 shadow-xs">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>High Score: {highScore}</span>
              </div>
            )}

            {onOpenDailyStreak && (
              <button
                type="button"
                id="btn-start-daily-streak"
                onClick={onOpenDailyStreak}
                className="flex items-center gap-1.5 bg-orange-100 hover:bg-orange-200 border-2 border-orange-300 px-3 py-2 rounded-xl text-xs font-black text-orange-950 shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Flame className="w-4 h-4 text-orange-600 fill-orange-400" />
                <span>Daily Streak: {currentStreak}d 🔥</span>
              </button>
            )}

            {onOpenLeaderboard && (
              <button
                type="button"
                id="btn-start-leaderboard"
                onClick={onOpenLeaderboard}
                className="flex items-center gap-1.5 bg-amber-300 hover:bg-amber-400 border-2 border-amber-400 px-3 py-2 rounded-xl text-xs font-black text-amber-950 shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-amber-900" />
                <span>World Standings 🌍</span>
              </button>
            )}

            {onOpenStars && (
              <button
                type="button"
                id="btn-start-stars"
                onClick={onOpenStars}
                className="flex items-center gap-1.5 bg-yellow-100 hover:bg-yellow-200 border-2 border-yellow-300 px-3 py-2 rounded-xl text-xs font-black text-yellow-950 shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Star className="w-4 h-4 text-yellow-600 fill-yellow-400" />
                <span>Star Constellation ⭐</span>
              </button>
            )}

            {onOpenStorage && (
              <button
                type="button"
                id="btn-start-storage"
                onClick={onOpenStorage}
                className="flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 border-2 border-amber-400 px-3 py-2 rounded-xl text-xs font-black text-amber-950 shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Package className="w-4 h-4 text-amber-700" />
                <span>Set Aside Storage 📦</span>
                {storedWordsCount > 0 && (
                  <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-black">
                    {storedWordsCount}
                  </span>
                )}
              </button>
            )}
          </div>

          <motion.button
            type="button"
            id="btn-start-game"
            onClick={onStartGame}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 min-w-[200px] py-4 px-6 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-base sm:text-lg shadow-[0_6px_0_#059669] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-400"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Begin Ascent as {profile.username || 'Climber'}!</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};
