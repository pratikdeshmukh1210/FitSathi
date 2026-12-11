import { useEffect, useState, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  Flame,
  Target,
  Zap,
  Plus,
  Trophy,
  Award,
  ArrowRight,
  Info,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const { refreshTick, openQuickLog } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshTick]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-3xl bg-slate-200/70" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  const summary = data?.summary || {};
  const weeklyChart = data?.weeklyChart || [];
  const recentActivities = data?.recentActivities || [];
  const upcomingChallenges = data?.upcomingChallenges || [];
  const earnedBadges = data?.earnedBadges || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 text-white p-6 sm:p-8 shadow-card relative overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <span>{user?.fitnessGoal || 'Stay Active'}</span>
              <span>•</span>
              <span>{user?.fitnessLevel || 'Beginner'}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-3">
              Welcome back, {user?.name?.split(' ')[0]}!
            </h2>
            <p className="text-slate-300 text-sm mt-1.5 max-w-xl">
              Your target rhythm is {user?.dailyAvailableTime || 20} mins/session,{' '}
              {user?.weeklyFrequency || 3} days a week. Every self-reported session moves you
              forward.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={openQuickLog}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Log a Workout
            </button>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/10 transition-all"
            >
              View Analytics
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Minutes
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-3">
            {summary.totalMinutes ?? 0}{' '}
            <span className="text-sm font-semibold text-slate-400">min</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {summary.weeklyMinutes ?? 0} mins logged this week
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Activities Done
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-3">
            {summary.activitiesCompleted ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {summary.weeklyActivities ?? 0} sessions this week
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Current Streak
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-3">
            {summary.currentStreak ?? 0}{' '}
            <span className="text-sm font-semibold text-slate-400">days</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Best streak: {summary.longestStreak ?? 0} days
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Weekly Goal
            </span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-3">
            {summary.weeklyGoalPct ?? 0}%
          </p>
          <div className="w-full h-2 rounded-full bg-slate-100 mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, summary.weeklyGoalPct ?? 0)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Est. Calories
            </span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <p className="font-display text-2xl font-extrabold text-slate-900">
              ~{summary.estimatedCaloriesWeek ?? 0}
            </p>
            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold uppercase text-slate-600">
              Estimate
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1" title={summary.caloriesEstimateNote}>
            <Info className="w-3 h-3 shrink-0 text-slate-400" />
            <span>This week • MET-based estimate</span>
          </p>
        </div>
      </div>

      {/* Main Content Grid: Chart + Upcoming Challenges */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Weekly Activity Minutes
              </h3>
              <p className="text-xs text-slate-500">
                Daily minutes logged this week from your database records
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Full Analytics →
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 20px -4px rgba(15,23,42,0.1)',
                  }}
                  formatter={(value) => [`${value} mins`, 'Duration']}
                />
                <Bar dataKey="minutes" fill="#10B981" radius={[8, 8, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-emerald-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Campus Challenges
              </h3>
            </div>
            <Link
              to="/challenges"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Explore All →
            </Link>
          </div>

          {upcomingChallenges.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-slate-500 text-sm">
              No active challenges found right now.
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {upcomingChallenges.map((ch) => (
                <Link
                  key={ch._id}
                  to={`/challenges/${ch._id}`}
                  className="block rounded-xl border border-slate-200/80 p-3.5 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-slate-900 truncate">{ch.title}</p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        ch.myCompleted
                          ? 'bg-emerald-100 text-emerald-700'
                          : ch.isJoined
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ch.myCompleted ? 'Completed' : ch.isJoined ? 'Joined' : 'Open'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                    <span>
                      {ch.activityType} • Target: {ch.targetValue} {ch.targetUnit}
                    </span>
                    <span>{ch.participantsCount} joined</span>
                  </div>
                  {ch.isJoined && (
                    <div className="mt-2.5">
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${ch.myProgressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Recent Activities + Personal Achievements */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Recent Activities
              </h3>
              <p className="text-xs text-slate-500">
                Your latest logged movement sessions
              </p>
            </div>
            <Link
              to="/activities"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Manage Activities →
            </Link>
          </div>

          {recentActivities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">No activities logged yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Log your first walk, stretch, or workout to start your streak!
              </p>
              <button
                onClick={openQuickLog}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                <Plus className="w-3.5 h-3.5" />
                Log First Activity
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <div
                  key={act._id}
                  className="py-3.5 flex items-center justify-between gap-4 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-slate-900">
                        {act.activityType}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/70 text-amber-800 text-[10px] font-semibold">
                        Self-Reported
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(act.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      {act.distance ? <span>{act.distance} km</span> : null}
                      {act.notes ? <span className="truncate max-w-[200px]">{act.notes}</span> : null}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display font-bold text-sm text-emerald-700">
                      {act.duration} min
                    </p>
                    <p className="text-[11px] text-slate-400">
                      ~{act.estimatedCalories || 0} kcal est.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Personal Achievements
              </h3>
            </div>
            <Link
              to="/achievements"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              All Badges →
            </Link>
          </div>

          {earnedBadges.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">No badges earned yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Log your first workout to automatically unlock the &ldquo;First Workout&rdquo; badge!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {earnedBadges.slice(0, 4).map((badge) => (
                <div
                  key={badge.key}
                  className="flex items-center gap-3.5 p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/70"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">{badge.name}</p>
                    <p className="text-xs text-slate-600 truncate">{badge.context || badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
