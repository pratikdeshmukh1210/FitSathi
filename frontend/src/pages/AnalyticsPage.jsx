import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Flame, Target, Calendar, Clock, Zap, Activity } from 'lucide-react';
import api from '../api/client';
import { ACTIVITY_COLORS } from '../constants/fitness';

export default function AnalyticsPage() {
  const { refreshTick } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics, refreshTick]);

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading analytics...</div>;
  }

  const overview = data?.overview || {};
  const dailyChart = data?.dailyChart || [];
  const weeklyChart = data?.weeklyChart || [];
  const monthlyChart = data?.monthlyChart || [];
  const distribution = data?.activityDistribution || [];
  const goalCompletion = data?.goalCompletion || {};
  const streakHistory = data?.streakHistory || {};
  const workoutHistory = data?.workoutHistory || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">Progress Analytics</h2>
        <p className="text-sm text-slate-500">
          Real-time visualizations generated directly from your recorded database activities and
          goals.
        </p>
      </div>

      {/* Top Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Total Duration</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {overview.totalMinutes || 0} min
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Total Workouts</span>
            <Activity className="w-4 h-4 text-sky-600" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {overview.totalSessions || 0}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Avg Session</span>
            <Target className="w-4 h-4 text-teal-600" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {overview.avgDurationPerSession || 0} min
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
            <span>Est. Calories</span>
            <Zap className="w-4 h-4 text-violet-600" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            ~{overview.totalEstimatedCalories || 0}{' '}
            <span className="text-xs font-semibold text-slate-400">kcal est.</span>
          </p>
        </div>
      </div>

      {/* Daily & Weekly Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <h3 className="font-display text-base font-bold text-slate-900">
            Daily Activity (Last 14 Days)
          </h3>
          <p className="text-xs text-slate-500 mb-4">Minutes per day</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                  formatter={(v) => [`${v} min`, 'Minutes']}
                />
                <Bar dataKey="minutes" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <h3 className="font-display text-base font-bold text-slate-900">
            Weekly Activity Trend (Last 8 Weeks)
          </h3>
          <p className="text-xs text-slate-500 mb-4">Total active minutes per week</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="weeklyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                  formatter={(v) => [`${v} min`, 'Weekly Minutes']}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#weeklyFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Chart + Activity Distribution */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <h3 className="font-display text-base font-bold text-slate-900">
            Monthly Activity (Last 6 Months)
          </h3>
          <p className="text-xs text-slate-500 mb-4">Minutes & sessions across months</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                  formatter={(v, name) => [
                    name === 'minutes' ? `${v} min` : `${v} sessions`,
                    name === 'minutes' ? 'Duration' : 'Sessions',
                  ]}
                />
                <Bar dataKey="minutes" fill="#0F172A" radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft flex flex-col">
          <h3 className="font-display text-base font-bold text-slate-900">
            Activity Distribution
          </h3>
          <p className="text-xs text-slate-500 mb-2">Share of total workout minutes by category</p>

          {distribution.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500 py-12">
              Log activities to view category distribution.
            </div>
          ) : (
            <div className="flex-1 grid sm:grid-cols-2 items-center gap-4">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distribution}
                      dataKey="minutes"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {distribution.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={ACTIVITY_COLORS[entry.name] || '#10B981'}
                        />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => [`${v} min`, 'Minutes']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {distribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 truncate text-slate-700 font-medium">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: ACTIVITY_COLORS[item.name] || '#10B981' }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-bold text-slate-900 shrink-0">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Goal Completion + 30-Day Streak History */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Goal Completion Rate
              </h3>
              <p className="text-xs text-slate-500">
                {goalCompletion.completedGoals || 0} completed •{' '}
                {goalCompletion.pendingGoals || 0} pending
              </p>
            </div>
            <span className="font-display text-2xl font-extrabold text-emerald-600">
              {goalCompletion.averageCompletionPct || 0}%
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden mb-5">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${goalCompletion.averageCompletionPct || 0}%` }}
            />
          </div>

          {!goalCompletion.goals?.length ? (
            <p className="text-xs text-slate-500">No personal goals created yet.</p>
          ) : (
            <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
              {goalCompletion.goals.map((g) => (
                <div key={g._id} className="text-xs">
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span className="truncate">{g.title}</span>
                    <span>{g.progress.overallPct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-teal-500 rounded-full"
                      style={{ width: `${g.progress.overallPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                30-Day Streak & Consistency History
              </h3>
              <p className="text-xs text-slate-500">
                Current: {streakHistory.currentStreak || 0}d • Best:{' '}
                {streakHistory.longestStreak || 0}d • Active days:{' '}
                {streakHistory.activeDaysCount || 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-10 sm:grid-cols-15 gap-2">
            {(streakHistory.calendar || []).map((day) => (
              <div
                key={day.dateKey}
                title={`${day.label}: ${day.minutes} min (${day.sessions} sessions)`}
                className={`aspect-square rounded-lg border flex items-center justify-center text-[10px] font-bold transition-all ${
                  day.active
                    ? day.minutes >= 30
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-emerald-200 border-emerald-300 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                {day.dateKey.slice(-2)}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-500 mt-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-100 border border-slate-200" /> Rest day
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-200 border border-emerald-300" /> Active
              (&lt;30m)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-600" /> Active (30m+)
            </span>
          </div>
        </div>
      </div>

      {/* Workout History Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600" />
          <h3 className="font-display text-base font-bold text-slate-900">
            Recent Workout History
          </h3>
        </div>
        {workoutHistory.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No workouts logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Activity</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Duration</th>
                  <th className="px-6 py-3">Est. Calories</th>
                  <th className="px-6 py-3">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workoutHistory.map((w) => (
                  <tr key={w._id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-semibold text-slate-900">{w.activityType}</td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {new Date(w.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-emerald-700">{w.duration} min</td>
                    <td className="px-6 py-3.5 text-slate-600">
                      ~{w.estimatedCalories || 0} kcal (Est.)
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                        Self-Reported
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
