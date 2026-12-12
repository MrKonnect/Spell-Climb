import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendingUp, Award, Mountain, Trophy, Sparkles, Activity, Calendar } from 'lucide-react';
import { GameplaySessionRecord } from '../utils/sessionTracker';
import { DifficultyMode, GameStats } from '../types';

interface ProgressOverTimeChartProps {
  sessions: GameplaySessionRecord[];
  stats: GameStats;
  difficulty: DifficultyMode;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
    payload: GameplaySessionRecord;
  }>;
  label?: string;
}

const CustomProgressTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl shadow-xl border border-white/20 text-xs backdrop-blur-md min-w-[190px]">
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/15">
          <span className="font-black text-amber-300">{data.sessionName}</span>
          <span className="text-[10px] text-slate-300 font-medium">{data.date}</span>
        </div>

        <div className="space-y-1.5 font-bold">
          <div className="flex items-center justify-between gap-3 text-amber-400">
            <span className="flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              <span>Score:</span>
            </span>
            <span className="font-black text-sm">{data.score.toLocaleString()} pts</span>
          </div>

          <div className="flex items-center justify-between gap-3 text-sky-300">
            <span className="flex items-center gap-1.5">
              <Mountain className="w-3.5 h-3.5" />
              <span>Mountain Level:</span>
            </span>
            <span className="font-black text-sm">Level {data.level}</span>
          </div>

          <div className="flex items-center justify-between gap-3 text-emerald-300 text-[11px] pt-1 border-t border-white/10">
            <span>Words Mastered:</span>
            <span>{data.wordsCompleted} words</span>
          </div>

          <div className="flex items-center justify-between gap-3 text-slate-300 text-[11px]">
            <span>Difficulty:</span>
            <span className="capitalize font-black text-white">{data.difficulty}</span>
          </div>
        </div>

        {data.isCurrent && (
          <div className="mt-2 text-center text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded-lg py-0.5">
            Active Live Run
          </div>
        )}
      </div>
    );
  }
  return null;
};

export const ProgressOverTimeChart: React.FC<ProgressOverTimeChartProps> = ({
  sessions,
  stats,
}) => {
  const [metricFilter, setMetricFilter] = useState<'both' | 'score' | 'level'>('both');

  // Compute summary stats
  const highestScore = Math.max(
    ...sessions.map((s) => s.score),
    stats.score,
    stats.highScore || 0
  );
  const highestLevel = Math.max(
    ...sessions.map((s) => s.level),
    stats.currentLevel
  );
  const totalWords = sessions.reduce((acc, s) => acc + s.wordsCompleted, 0);

  // Score growth rate comparison between first and latest session
  const firstSessionScore = sessions[0]?.score || 1;
  const latestSessionScore = sessions[sessions.length - 1]?.score || stats.score;
  const growthRate =
    firstSessionScore > 0
      ? Math.round(((latestSessionScore - firstSessionScore) / firstSessionScore) * 100)
      : 100;

  return (
    <div id="progress-over-time-container" className="space-y-4">
      {/* Top Metric Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>Peak Score</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-950 mt-1">
            {highestScore.toLocaleString()}
          </div>
          <div className="text-[10px] text-amber-700/80 font-semibold mt-0.5">
            Best Expedition Points
          </div>
        </div>

        <div className="bg-gradient-to-br from-sky-50 to-blue-50 border-2 border-sky-200 rounded-2xl p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-800 uppercase tracking-wider">
            <Mountain className="w-3.5 h-3.5 text-sky-600" />
            <span>Highest Level</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-sky-950 mt-1">
            Level {highestLevel}
          </div>
          <div className="text-[10px] text-sky-700/80 font-semibold mt-0.5">
            Max Altitude Scaled
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Performance Gain</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-950 mt-1">
            {growthRate >= 0 ? `+${growthRate}%` : `${growthRate}%`}
          </div>
          <div className="text-[10px] text-emerald-700/80 font-semibold mt-0.5">
            Trend across sessions
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-2xl p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-800 uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            <span>Words Mastered</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-indigo-950 mt-1">
            {totalWords}
          </div>
          <div className="text-[10px] text-indigo-700/80 font-semibold mt-0.5">
            Total session vocabulary
          </div>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-sky-700">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Expedition Performance Curve</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
              Score vs. Mountain Levels Over Recent Sessions
            </h3>
          </div>

          {/* Metric View Selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-black border border-slate-200">
            <button
              type="button"
              onClick={() => setMetricFilter('both')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                metricFilter === 'both'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Both (Dual Axes)
            </button>
            <button
              type="button"
              onClick={() => setMetricFilter('score')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                metricFilter === 'score'
                  ? 'bg-amber-400 text-amber-950 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Score Only
            </button>
            <button
              type="button"
              onClick={() => setMetricFilter('level')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                metricFilter === 'level'
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Level Only
            </button>
          </div>
        </div>

        {/* Recharts Progress Visualization */}
        <div className="w-full h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={sessions}
              margin={{ top: 12, right: 18, left: -6, bottom: 8 }}
            >
              <defs>
                <linearGradient id="scoreAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="levelAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />

              <XAxis
                dataKey="sessionName"
                tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />

              {(metricFilter === 'both' || metricFilter === 'score') && (
                <YAxis
                  yAxisId="scoreAxis"
                  orientation="left"
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#d97706' }}
                  tickLine={false}
                  axisLine={{ stroke: '#fde68a' }}
                  tickFormatter={(val) => `${val}`}
                />
              )}

              {(metricFilter === 'both' || metricFilter === 'level') && (
                <YAxis
                  yAxisId="levelAxis"
                  orientation="right"
                  domain={[1, 9]}
                  allowDecimals={false}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#0284c7' }}
                  tickLine={false}
                  axisLine={{ stroke: '#bae6fd' }}
                  tickFormatter={(val) => `Lvl ${val}`}
                />
              )}

              <Tooltip content={<CustomProgressTooltip />} />

              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '8px', fontSize: '11px', fontWeight: 800 }}
              />

              {(metricFilter === 'both' || metricFilter === 'score') && (
                <Area
                  yAxisId="scoreAxis"
                  type="monotone"
                  dataKey="score"
                  name="Score (pts)"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#scoreAreaGradient)"
                  activeDot={{ r: 7, stroke: '#ffffff', strokeWidth: 2, fill: '#d97706' }}
                />
              )}

              {(metricFilter === 'both' || metricFilter === 'level') && (
                <Line
                  yAxisId="levelAxis"
                  type="monotone"
                  dataKey="level"
                  name="Mountain Level"
                  stroke="#0ea5e9"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: '#ffffff', strokeWidth: 2, fill: '#0284c7' }}
                  activeDot={{ r: 7, stroke: '#ffffff', strokeWidth: 2, fill: '#0284c7' }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold mt-2 pt-2 border-t border-slate-100">
          <span>🟡 Amber Area: Score points earned</span>
          <span>🔵 Sky Line: Mountain level conquered (1 - 9)</span>
        </div>
      </div>

      {/* Session History Log Cards */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-4 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-slate-500 px-1">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Recent Sessions Log ({sessions.length})</span>
          </span>
          <span>Altitude & Performance</span>
        </div>

        <div className="space-y-2">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all ${
                sess.isCurrent
                  ? 'bg-amber-50/90 border-amber-300 ring-2 ring-amber-200 shadow-xs'
                  : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                    sess.isCurrent
                      ? 'bg-amber-400 text-amber-950 shadow-xs'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {sess.isCurrent ? '🧗' : `L${sess.level}`}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs sm:text-sm font-black text-slate-900 truncate">
                      {sess.sessionName}
                    </span>
                    {sess.isCurrent && (
                      <span className="bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-md animate-pulse">
                        LIVE
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500 font-bold bg-white border border-slate-200 px-1.5 py-0.2 rounded-md">
                      {sess.date}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold mt-0.5">
                    <span>{sess.wordsCompleted} words</span>
                    <span>•</span>
                    <span className="capitalize text-sky-700 font-extrabold">{sess.difficulty}</span>
                    <span>•</span>
                    <span className="text-emerald-600 font-extrabold">{sess.accuracy}% precision</span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-sm font-black text-slate-900">
                  {sess.score.toLocaleString()} <span className="text-xs text-amber-600 font-bold">pts</span>
                </div>
                <div className="text-[10px] font-black text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-lg mt-0.5 inline-block">
                  Level {sess.level}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
