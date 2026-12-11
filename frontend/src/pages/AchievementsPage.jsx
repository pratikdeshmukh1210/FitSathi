import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Award,
  Flame,
  CalendarCheck,
  Sparkles,
  Footprints,
  Trophy,
  Users,
  Target,
  Compass,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/client';

const ICON_MAP = {
  Sparkles,
  Flame,
  CalendarCheck,
  Footprints,
  Trophy,
  Users,
  Target,
  Compass,
};

export default function AchievementsPage() {
  const { refreshTick } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAchievements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/achievements');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load achievements:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements, refreshTick]);

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading achievements...</div>;
  }

  const streaks = data?.streaks || {};
  const badges = data?.badges || [];
  const earnedBadges = badges.filter((b) => b.earned);
  const lockedBadges = badges.filter((b) => !b.earned);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Rewards, Streaks & Achievements
        </h2>
        <p className="text-sm text-slate-500">
          Badges are awarded automatically when your real activity, goal, team, or challenge
          milestones are reached.
        </p>
      </div>

      {/* Streak & Badge Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Current Streak
            </span>
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {streaks.currentStreak || 0} days
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Longest Streak
            </span>
            <Trophy className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {streaks.longestStreak || 0} days
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Days
            </span>
            <CalendarCheck className="w-5 h-5 text-sky-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {streaks.activeDaysCount || 0} days
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Badges Earned
            </span>
            <Award className="w-5 h-5 text-violet-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-emerald-700 mt-2">
            {streaks.earnedCount || 0} / {streaks.totalBadgesCount || badges.length}
          </p>
        </div>
      </div>

      {/* Earned Badges */}
      <section className="space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900">
          Unlocked Badges ({earnedBadges.length})
        </h3>
        {earnedBadges.length === 0 ? (
          <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No badges unlocked yet — log your first activity to earn &ldquo;First Workout&rdquo;!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {earnedBadges.map((b) => {
              const Icon = ICON_MAP[b.icon] || Award;
              return (
                <div
                  key={b.key}
                  className="rounded-2xl bg-white border border-emerald-200 p-5 shadow-soft flex items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display font-bold text-slate-900">{b.name}</h4>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{b.description}</p>
                    <p className="text-[11px] font-semibold text-emerald-700 mt-2">
                      Earned {new Date(b.earnedAt).toLocaleDateString()} • +{b.points} pts
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming / Locked Badges */}
      <section className="space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900">
          Next Milestones to Unlock ({lockedBadges.length})
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {lockedBadges.map((b) => {
            const Icon = ICON_MAP[b.icon] || Lock;
            return (
              <div
                key={b.key}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft flex items-start gap-4 opacity-90"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display font-bold text-slate-800">{b.name}</h4>
                    <span className="text-[11px] font-semibold text-slate-400">+{b.points} pts</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{b.description}</p>
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                      <span>{b.progressText}</span>
                      <span>{b.progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${b.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
