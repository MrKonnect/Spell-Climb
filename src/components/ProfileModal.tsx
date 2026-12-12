import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Upload,
  User,
  Trash2,
  Check,
  Trophy,
  Flame,
  Award,
  Sparkles,
  ShieldAlert,
  Wind,
  Trees,
  Volume2,
  VolumeX,
  Star,
  Package,
  Database,
  Phone,
} from 'lucide-react';
import { DifficultyMode, GenderOption, UserProfile, GameSettings, GameStats, AmbientSoundType } from '../types';
import { DIFFICULTY_DETAILS } from '../utils/difficulty';
import { ProfileAvatar } from './ProfileAvatar';
import { COUNTRIES_LIST } from '../data/leaderboard';
import { loadOwnedStarIds } from '../utils/stars';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  stats: GameStats;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onOpenStorage?: () => void;
  onOpenAuthModal?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  settings,
  stats,
  onUpdateSettings,
  onOpenStorage,
  onOpenAuthModal,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [username, setUsername] = useState<string>(settings.profile?.username || 'Trailblazer');
  const [phoneNumber, setPhoneNumber] = useState<string>(settings.profile?.phoneNumber || '');
  const [fullName, setFullName] = useState<string>(settings.profile?.fullName || '');
  const [gender, setGender] = useState<GenderOption>(settings.profile?.gender || 'non-binary');
  const [age, setAge] = useState<number | string>(settings.profile?.age || 10);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(settings.profile?.avatarUrl);
  const [countryCode, setCountryCode] = useState<string>(settings.profile?.countryCode || 'NG');
  const [difficulty, setDifficulty] = useState<DifficultyMode>(settings.difficulty || 'novice');
  const [ambientSoundEnabled, setAmbientSoundEnabled] = useState<boolean>(settings.ambientSoundEnabled || false);
  const [ambientSoundType, setAmbientSoundType] = useState<AmbientSoundType>(settings.ambientSoundType || 'wind');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(settings.soundEnabled !== false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Sync state if modal opens
  React.useEffect(() => {
    if (isOpen) {
      setUsername(settings.profile?.username || 'Trailblazer');
      setPhoneNumber(settings.profile?.phoneNumber || '');
      setFullName(settings.profile?.fullName || '');
      setGender(settings.profile?.gender || 'non-binary');
      setAge(settings.profile?.age || 10);
      setAvatarUrl(settings.profile?.avatarUrl);
      setCountryCode(settings.profile?.countryCode || 'NG');
      setDifficulty(settings.difficulty || 'novice');
      setAmbientSoundEnabled(settings.ambientSoundEnabled || false);
      setAmbientSoundType(settings.ambientSoundType || 'wind');
      setSoundEnabled(settings.soundEnabled !== false);
      setSaveSuccess(false);
    }
  }, [isOpen, settings]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate image format
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const selCountry = COUNTRIES_LIST.find((c) => c.code === countryCode) || {
      code: 'NG',
      name: 'Nigeria',
      flag: '🇳🇬',
    };

    const updatedProfile: UserProfile = {
      username: username.trim() || 'Trailblazer',
      fullName: fullName.trim() || username.trim() || 'Trailblazer',
      phoneNumber: phoneNumber.trim() || undefined,
      gender,
      age: Number(age) || 10,
      avatarUrl,
      countryCode: selCountry.code,
      countryName: selCountry.name,
      countryFlag: selCountry.flag,
      climberTitle: getClimberTitle(stats.score),
    };

    onUpdateSettings({
      profile: updatedProfile,
      difficulty,
      soundEnabled,
      ambientSoundEnabled,
      ambientSoundType,
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 600);
  };

  const getClimberTitle = (score: number) => {
    if (score > 1000) return 'Summit Conqueror 👑';
    if (score > 500) return 'Alpine Pathfinder 🏔️';
    if (score > 200) return 'Mountain Explorer 🧭';
    return 'Basecamp Apprentice 🎒';
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-sky-950/60 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border-4 border-white overflow-hidden my-auto relative"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-sky-600 via-sky-500 to-teal-500 p-5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-xl border border-white/30">
                🧗
              </div>
              <div>
                <h2 className="text-lg font-black tracking-tight">Player Profile & Expedition Settings</h2>
                <p className="text-xs text-sky-100 font-medium">Customize your mountaineer persona & difficulty</p>
              </div>
            </div>

            <button
              type="button"
              id="btn-close-profile-modal"
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-5">
            {/* Avatar & Photo Upload Section */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-sky-50/80 p-4 rounded-2xl border-2 border-sky-100">
              <div className="relative group">
                <ProfileAvatar
                  profile={{ username, gender, age, avatarUrl }}
                  fallbackClimber={settings.climber}
                  size="xl"
                />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <div className="text-sm font-black text-sky-950">Profile Picture</div>
                <p className="text-xs text-sky-800/80">Upload your own photo or use your climber companion mascot.</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  <button
                    type="button"
                    id="btn-upload-photo"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                  </button>

                  {avatarUrl && (
                    <button
                      type="button"
                      id="btn-remove-photo"
                      onClick={() => setAvatarUrl(undefined)}
                      className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Use Mascot</span>
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>
              </div>
            </div>

            {/* Basic Info: Username, Phone, Country, Gender, Age */}
            <div className="space-y-3">
              {/* Cloud Database Integration Banner */}
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-xs font-black text-emerald-950">Gamer Cloud Database</div>
                    <div className="text-[10px] text-emerald-800 font-medium">
                      {phoneNumber
                        ? `Synced ID: ${phoneNumber}`
                        : 'Sign up or load progress with your phone number and name'}
                    </div>
                  </div>
                </div>
                {onOpenAuthModal && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuthModal();
                    }}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black shrink-0 transition-colors cursor-pointer shadow-xs"
                  >
                    {phoneNumber ? 'Manage Sync' : 'Sign Up / Query'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Username */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-1">
                    Explorer Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-sky-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      id="input-modal-username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      maxLength={20}
                      placeholder="Enter your name"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-sky-200 focus:border-sky-500 rounded-xl text-sm font-bold text-sky-950 focus:outline-none shadow-xs"
                      required
                    />
                  </div>
                </div>

                {/* Phone Number (Gamer DB Key) */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-1 flex items-center justify-between">
                    <span>Phone Number</span>
                    <span className="text-[10px] text-emerald-700 font-bold">Cloud Key</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      id="input-modal-phone"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+234 801 234 5678"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-sky-200 focus:border-emerald-500 rounded-xl text-sm font-bold text-sky-950 focus:outline-none shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Country Selection */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-1 flex items-center justify-between">
                  <span>Country (World Board Flag)</span>
                  <span className="text-[10px] text-emerald-800 font-extrabold bg-emerald-100 px-1.5 py-0.5 rounded-sm">
                    Default: 🇳🇬 Nigeria
                  </span>
                </label>
                <select
                  id="select-profile-country"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border-2 border-sky-200 focus:border-sky-500 rounded-xl text-sm font-black text-sky-950 focus:outline-none shadow-xs cursor-pointer"
                >
                  {COUNTRIES_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Gender */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-1">
                    Gender
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'male', label: 'Male ♂️' },
                        { id: 'female', label: 'Female ♀️' },
                        { id: 'non-binary', label: 'Other 🌟' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        id={`btn-gender-${opt.id}`}
                        onClick={() => setGender(opt.id)}
                        className={`py-2 px-1 text-center text-xs font-black rounded-xl border-2 transition-all cursor-pointer ${
                          gender === opt.id
                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                            : 'bg-white text-sky-900 border-sky-200 hover:bg-sky-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Age */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-sky-900 mb-1">
                    Age
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAge((prev) => Math.max(4, Number(prev) - 1))}
                      className="w-9 h-9 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-base flex items-center justify-center border border-sky-200 cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      id="input-modal-age"
                      min={4}
                      max={120}
                      value={age}
                      onChange={(e) => setAge(Math.max(1, Number(e.target.value)))}
                      className="flex-1 text-center py-2 bg-white border-2 border-sky-200 rounded-xl text-sm font-black text-sky-950 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setAge((prev) => Math.min(120, Number(prev) + 1))}
                      className="w-9 h-9 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-black text-base flex items-center justify-center border border-sky-200 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Difficulty Mode Selector */}
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-black uppercase tracking-wider text-sky-900">
                Expedition Difficulty
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['novice', 'amateur', 'pro'] as DifficultyMode[]).map((mode) => {
                  const details = DIFFICULTY_DETAILS[mode];
                  const isSelected = difficulty === mode;

                  return (
                    <button
                      key={mode}
                      type="button"
                      id={`btn-modal-difficulty-${mode}`}
                      onClick={() => setDifficulty(mode)}
                      className={`p-2.5 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all cursor-pointer ${
                        isSelected
                          ? `${details.badgeColor} border-current shadow-md scale-[1.02] ring-2 ring-sky-300`
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xl mb-1">{details.icon}</span>
                      <span className="text-xs font-black tracking-tight">{details.name}</span>
                      <span className="text-[10px] opacity-75 font-semibold mt-0.5">
                        {mode === 'novice' ? '0 Decoys' : mode === 'amateur' ? '+1-2 Decoys' : '+2-4 Decoys'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Description pill for selected difficulty */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-700 font-medium">
                <strong className="text-sky-950 font-black mr-1">{DIFFICULTY_DETAILS[difficulty].label}:</strong>
                {DIFFICULTY_DETAILS[difficulty].description}
              </div>
            </div>

            {/* Audio & Mountain Atmosphere Settings */}
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-black uppercase tracking-wider text-sky-900">
                Audio & Mountain Atmosphere
              </label>
              <div className="grid grid-cols-2 gap-2">
                {/* Sound FX Toggle */}
                <button
                  type="button"
                  id="btn-profile-toggle-sound"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`p-2.5 rounded-2xl border-2 flex items-center gap-2 transition-all cursor-pointer ${
                    soundEnabled
                      ? 'bg-sky-50 border-sky-300 text-sky-950 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  <div className={`p-1.5 rounded-xl ${soundEnabled ? 'bg-sky-200 text-sky-800' : 'bg-slate-100 text-slate-400'}`}>
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-black">Sound FX</div>
                    <div className="text-[10px] font-bold text-sky-700/80">{soundEnabled ? 'Enabled' : 'Muted'}</div>
                  </div>
                </button>

                {/* Ambient Atmosphere Toggle */}
                <button
                  type="button"
                  id="btn-profile-toggle-ambient"
                  onClick={() => setAmbientSoundEnabled(!ambientSoundEnabled)}
                  className={`p-2.5 rounded-2xl border-2 flex items-center gap-2 transition-all cursor-pointer ${
                    ambientSoundEnabled
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-950 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  <div className={`p-1.5 rounded-xl ${ambientSoundEnabled ? 'bg-indigo-200 text-indigo-800' : 'bg-slate-100 text-slate-400'}`}>
                    {ambientSoundType === 'wind' ? (
                      <Wind className="w-4 h-4 text-indigo-700" />
                    ) : (
                      <Trees className="w-4 h-4 text-emerald-700" />
                    )}
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-black">Atmosphere 🏔️</div>
                    <div className="text-[10px] font-bold text-indigo-700/80">{ambientSoundEnabled ? 'Active' : 'Off'}</div>
                  </div>
                </button>
              </div>

              {/* Sound Type Selection when Ambient Sound is enabled */}
              {ambientSoundEnabled && (
                <div className="p-2 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-indigo-950">Ambience Type:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAmbientSoundType('wind')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1 border transition-all cursor-pointer ${
                        ambientSoundType === 'wind'
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                          : 'bg-white text-indigo-900 border-indigo-200 hover:bg-indigo-100'
                      }`}
                    >
                      <Wind className="w-3 h-3" />
                      <span>Wind 💨</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmbientSoundType('nature')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black flex items-center gap-1 border transition-all cursor-pointer ${
                        ambientSoundType === 'nature'
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                          : 'bg-white text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      <Trees className="w-3 h-3" />
                      <span>Nature 🌲</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Stats Summary Pill with Daily Streak & Stars */}
            <div className="bg-sky-100/70 border-2 border-sky-200 rounded-2xl p-3 grid grid-cols-5 items-center text-center gap-1">
              <div>
                <div className="text-[9px] uppercase font-black text-sky-700 flex items-center justify-center gap-1">
                  <Trophy className="w-3 h-3 text-amber-500" />
                  <span>High</span>
                </div>
                <div className="text-sm font-black text-sky-950">{stats.highScore}</div>
              </div>
              <div className="border-l border-sky-200 pl-1">
                <div className="text-[9px] uppercase font-black text-orange-700 flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3 text-orange-500" />
                  <span>Streak</span>
                </div>
                <div className="text-sm font-black text-orange-950">
                  {stats.dailyStreak?.currentStreak || 1}d
                </div>
              </div>
              <div className="border-l border-sky-200 pl-1">
                <div className="text-[9px] uppercase font-black text-yellow-800 flex items-center justify-center gap-1">
                  <Star className="w-3 h-3 text-yellow-600 fill-yellow-400" />
                  <span>Stars</span>
                </div>
                <div className="text-sm font-black text-yellow-950">
                  {loadOwnedStarIds().length} ⭐
                </div>
              </div>
              <div className="border-l border-sky-200 pl-1">
                <div className="text-[9px] uppercase font-black text-sky-700 flex items-center justify-center gap-1">
                  <Award className="w-3 h-3 text-emerald-600" />
                  <span>Flawless</span>
                </div>
                <div className="text-sm font-black text-sky-950">{stats.flawlessLevels}</div>
              </div>
              <div className="border-l border-sky-200 pl-1">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenStorage) {
                      onClose();
                      onOpenStorage();
                    }
                  }}
                  className="w-full text-center hover:opacity-80 transition-opacity cursor-pointer"
                  title="View Banked Set Aside Storage Words"
                >
                  <div className="text-[9px] uppercase font-black text-amber-800 flex items-center justify-center gap-1">
                    <Package className="w-3 h-3 text-amber-600" />
                    <span>Banked</span>
                  </div>
                  <div className="text-sm font-black text-amber-950">
                    {stats.storedWordsCount || 0} 📦
                  </div>
                </button>
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              id="btn-save-profile"
              className="w-full py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-base shadow-[0_4px_0_#059669] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Profile Saved!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Save Profile & Difficulty</span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
