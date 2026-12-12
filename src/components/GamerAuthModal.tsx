import React, { useState } from 'react';
import { Phone, User, CheckCircle2, Search, Sparkles, X, Shield, ArrowRight, Loader2, Database } from 'lucide-react';
import { COUNTRIES_LIST } from '../data/leaderboard';
import { GamerRecord, queryGamerByPhoneAndName, registerOrUpdateGamer } from '../services/firebase';
import { GameSettings, GameStats, UserProfile } from '../types';

interface GamerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  stats: GameStats;
  onGamerLoaded: (profile: UserProfile, gamerRecord: GamerRecord) => void;
}

export const GamerAuthModal: React.FC<GamerAuthModalProps> = ({
  isOpen,
  onClose,
  settings,
  stats,
  onGamerLoaded,
}) => {
  const [activeTab, setActiveTab] = useState<'signup' | 'lookup'>('signup');
  const [phoneNumber, setPhoneNumber] = useState(settings.profile?.phoneNumber || '');
  const [fullName, setFullName] = useState(settings.profile?.fullName || settings.profile?.username || '');
  const [countryCode, setCountryCode] = useState(settings.profile?.countryCode || 'NG');
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      setFeedback({ type: 'error', message: 'Please enter your phone number to sign up.' });
      return;
    }
    if (!fullName.trim()) {
      setFeedback({ type: 'error', message: 'Please enter your gamer full name.' });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    try {
      const selectedCountry = COUNTRIES_LIST.find((c) => c.code === countryCode) || {
        code: 'NG',
        name: 'Nigeria',
        flag: '🇳🇬',
      };

      const record = await registerOrUpdateGamer({
        phoneNumber,
        name: fullName,
        countryCode: selectedCountry.code,
        countryName: selectedCountry.name,
        countryFlag: selectedCountry.flag,
        gender: settings.profile?.gender || 'non-binary',
        age: typeof settings.profile?.age === 'number' ? settings.profile.age : 10,
        climber: settings.climber,
        stats,
      });

      const updatedProfile: UserProfile = {
        ...settings.profile,
        username: record.username || fullName,
        fullName: record.name,
        phoneNumber: record.phoneNumber,
        countryCode: record.countryCode,
        countryName: record.countryName,
        countryFlag: record.countryFlag,
      };

      onGamerLoaded(updatedProfile, record);
      setFeedback({
        type: 'success',
        message: `Welcome, ${record.name}! Your climber profile has been saved to the database.`,
      });
      setTimeout(() => {
        onClose();
      }, 1400);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to register account.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim() && !fullName.trim()) {
      setFeedback({
        type: 'error',
        message: 'Enter your phone number or name to search your database records.',
      });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    try {
      const record = await queryGamerByPhoneAndName(phoneNumber, fullName);

      if (!record) {
        setFeedback({
          type: 'error',
          message: 'No gamer found with that phone number and name. You can sign up in seconds!',
        });
        return;
      }

      const updatedProfile: UserProfile = {
        ...settings.profile,
        username: record.username || record.name,
        fullName: record.name,
        phoneNumber: record.phoneNumber,
        countryCode: record.countryCode,
        countryName: record.countryName,
        countryFlag: record.countryFlag,
        gender: (record.gender as any) || settings.profile?.gender || 'non-binary',
        age: record.age || 10,
      };

      onGamerLoaded(updatedProfile, record);
      setFeedback({
        type: 'success',
        message: `Found account for ${record.name}! High score: ${record.highScore} pts. Profile loaded!`,
      });
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error querying database records.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border-4 border-amber-300 overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-700 p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
              <Database className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-wide">Gamer Cloud Database</h2>
              <p className="text-xs text-teal-100 font-medium">
                Sign up with your phone number & name to save your climb
              </p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex mt-4 p-1 bg-black/20 rounded-xl">
            <button
              onClick={() => {
                setActiveTab('signup');
                setFeedback(null);
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'signup'
                  ? 'bg-white text-emerald-800 shadow'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Sign Up / Register
            </button>
            <button
              onClick={() => {
                setActiveTab('lookup');
                setFeedback(null);
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'lookup'
                  ? 'bg-white text-teal-800 shadow'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Query / Load Gamer
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {feedback && (
            <div
              className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Shield className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {activeTab === 'signup' ? (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-emerald-600" /> Gamer Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Adebayo Ogunlesi"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" /> Phone Number (Unique Identifier)
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. +234 801 234 5678"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Used as your permanent database key to save & retrieve career stats.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Country
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-sm font-medium bg-slate-50 text-slate-800"
                >
                  {COUNTRIES_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white rounded-2xl font-black text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-98"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span>Create / Save Gamer Database Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLookup} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-600" /> Registered Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. +234 801 234 5678"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-teal-500 focus:outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-teal-600" /> Gamer Name (Optional confirmation)
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Adebayo"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 focus:border-teal-500 focus:outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
                💡 <strong>Instant Query:</strong> Enter your phone number and name to pull your saved high scores, camp milestones, and character preferences from the cloud database.
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:opacity-50 text-white rounded-2xl font-black text-sm shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-98"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Query Gamer Database</span>
                  </>
                )}
              </button>
            </form>
          )}

          {settings.profile?.phoneNumber && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Current Cloud Sync ID:</span>
              <span className="font-mono font-bold text-slate-700">
                {settings.profile.phoneNumber} ({settings.profile.countryFlag || '🇳🇬'})
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
