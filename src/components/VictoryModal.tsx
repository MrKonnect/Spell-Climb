import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, Star, Flame, RotateCcw, Award, Globe } from 'lucide-react';
import { ClimberCharacter, GameStats, UserProfile } from '../types';
import { ClimberAvatar, CLIMBER_DETAILS } from './ClimberAvatar';
import { ProfileAvatar } from './ProfileAvatar';

interface VictoryModalProps {
  stats: GameStats;
  climber: ClimberCharacter;
  profile?: UserProfile;
  onPlayAgain: () => void;
  onOpenLeaderboard?: () => void;
  onOpenStars?: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  stats,
  climber,
  profile,
  onPlayAgain,
  onOpenLeaderboard,
  onOpenStars,
}) => {
  useEffect(() => {
    // Blast celebratory confetti cannons
    const count = 200;
    const defaults = { origin: { y: 0.7 } };

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      });
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }, []);

  const climberInfo = CLIMBER_DETAILS[climber];
  const playerName = profile?.username || climberInfo.name;

  return (
    <div
      id="victory-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sky-950/70 backdrop-blur-md overflow-y-auto font-sans"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white/90 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-white text-center relative overflow-hidden my-6"
      >
        {/* Summit Golden Crown Badge */}
        <div className="inline-flex items-center gap-2 bg-amber-400 text-amber-950 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider mb-3 shadow-[0_3px_0_#d97706] border-2 border-white">
          <Award className="w-4 h-4" />
          <span>Summit Conquered • 6,000m Peak</span>
        </div>

        {/* Climber / Avatar with Trophy */}
        <div className="relative inline-block mb-3">
          {profile?.avatarUrl ? (
            <ProfileAvatar profile={profile} fallbackClimber={climber} size="xl" showBadge />
          ) : (
            <ClimberAvatar character={climber} mood="celebrating" size="xl" />
          )}
          <motion.div
            className="absolute -top-3 -right-3 text-3xl"
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            👑
          </motion.div>
        </div>

        <h2 className="text-3xl sm:text-4xl font-black text-sky-950 tracking-tight">
          Grand Peak Master, {playerName}!
        </h2>
        <p className="text-sm text-sky-800/80 font-bold mt-1">
          You and {climberInfo.name} have conquered every challenge from 2-letter to 10-letter words!
        </p>

        {/* Score Board Card */}
        <div className="bg-sky-50/80 border-2 border-white rounded-2xl p-4 my-5 shadow-sm">
          <div className="text-xs uppercase font-black text-sky-600 mb-1">Final Expedition Score</div>
          <div className="text-4xl sm:text-5xl font-black text-amber-500 leading-none mb-3">
            {stats.score}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t-2 border-white">
            <div className="bg-white rounded-xl p-2.5 border border-sky-100 shadow-xs">
              <Star className="w-4 h-4 text-emerald-500 mx-auto mb-1 fill-emerald-200" />
              <div className="text-[10px] text-sky-800 font-bold">Flawless Words</div>
              <div className="text-sm font-black text-sky-950">{stats.flawlessLevels} / 9</div>
            </div>

            <div className="bg-white rounded-xl p-2.5 border border-sky-100 shadow-xs">
              <Flame className="w-4 h-4 text-amber-500 mx-auto mb-1 fill-amber-300" />
              <div className="text-[10px] text-sky-800 font-bold">Best Streak</div>
              <div className="text-sm font-black text-sky-950">{stats.bestStreak} 🔥</div>
            </div>

            <div className="bg-white rounded-xl p-2.5 border border-sky-100 shadow-xs">
              <Trophy className="w-4 h-4 text-sky-600 mx-auto mb-1" />
              <div className="text-[10px] text-sky-800 font-bold">High Score</div>
              <div className="text-sm font-black text-sky-950">{stats.highScore}</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            {onOpenLeaderboard && (
              <motion.button
                type="button"
                id="btn-victory-leaderboard"
                onClick={onOpenLeaderboard}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-1/2 py-3.5 px-4 bg-sky-600 hover:bg-sky-500 text-white rounded-2xl font-black text-sm shadow-[0_4px_0_#0369a1] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 cursor-pointer border-2 border-sky-400"
              >
                <Globe className="w-4 h-4" />
                <span>World Standings 🌍</span>
              </motion.button>
            )}

            {onOpenStars && (
              <motion.button
                type="button"
                id="btn-victory-stars"
                onClick={onOpenStars}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-1/2 py-3.5 px-4 bg-yellow-400 hover:bg-yellow-300 text-yellow-950 rounded-2xl font-black text-sm shadow-[0_4px_0_#ca8a04] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 cursor-pointer border-2 border-yellow-300"
              >
                <Star className="w-4 h-4 fill-yellow-950/20 text-yellow-950" />
                <span>Star Constellation ⭐</span>
              </motion.button>
            )}
          </div>

          <motion.button
            type="button"
            id="btn-victory-play-again"
            onClick={onPlayAgain}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-4 px-6 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-base shadow-[0_5px_0_#059669] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-400"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Begin New Expedition</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};
