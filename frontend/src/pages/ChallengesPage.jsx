import { useEffect, useState, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Trophy, Plus, Users, Calendar, ArrowRight, CheckCircle2, X } from 'lucide-react';
import api from '../api/client';
import { ACTIVITY_CATEGORIES } from '../constants/fitness';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function ChallengesPage() {
  const { refreshTick } = useOutletContext();
  const { addToast, showBadgesUnlocked } = useToast();
  const { refreshUser } = useAuth();

  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | joined | completed
  const [createOpen, setCreateOpen] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const nextWeekDate = new Date();
  nextWeekDate.setDate(nextWeekDate.getDate() + 14);
  const twoWeeksStr = nextWeekDate.toISOString().split('T')[0];

  const [form, setForm] = useState({
    title: '',
    description: '',
    startDate: todayStr,
    endDate: twoWeeksStr,
    activityType: 'All Activities',
    targetValue: 150,
    targetUnit: 'minutes',
    challengeMode: 'Campus',
    difficulty: 'All Levels',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/challenges');
      setChallenges(data.challenges || []);
    } catch (err) {
      addToast({
        title: 'Failed to load challenges',
        description: err.response?.data?.message || 'Please try again.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadChallenges();
  }, [loadChallenges, refreshTick]);

  const handleJoin = async (id) => {
    try {
      const { data } = await api.post(`/challenges/${id}/join`);
      addToast({ title: 'Challenge joined!', description: data.message });
      if (data.newlyEarnedBadges?.length) showBadgesUnlocked(data.newlyEarnedBadges);
      await refreshUser();
      loadChallenges();
    } catch (err) {
      addToast({
        title: 'Could not join challenge',
        description: err.response?.data?.message || 'Try again.',
        type: 'error',
      });
    }
  };

  const handleLeave = async (id) => {
    try {
      const { data } = await api.post(`/challenges/${id}/leave`);
      addToast({ title: 'Left challenge', description: data.message });
      await refreshUser();
      loadChallenges();
    } catch (err) {
      addToast({
        title: 'Could not leave challenge',
        description: err.response?.data?.message || 'Try again.',
        type: 'error',
      });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/challenges', form);
      addToast({ title: 'Challenge created!', description: data.message });
      setCreateOpen(false);
      await refreshUser();
      loadChallenges();
    } catch (err) {
      addToast({
        title: 'Creation failed',
        description: err.response?.data?.message || 'Please check fields.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = challenges.filter((c) => {
    if (filter === 'joined') return c.isJoined;
    if (filter === 'completed') return c.myCompleted;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Campus Fitness Challenges
          </h2>
          <p className="text-sm text-slate-500">
            Join official campus drives or launch a custom challenge with your peers.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Create Challenge
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 shadow-soft">
        {[
          { key: 'all', label: `All Challenges (${challenges.length})` },
          { key: 'joined', label: `Joined (${challenges.filter((c) => c.isJoined).length})` },
          {
            key: 'completed',
            label: `Completed (${challenges.filter((c) => c.myCompleted).length})`,
          },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              filter === t.key
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading challenges...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-12 text-center">
          <Trophy className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <p className="font-display font-bold text-slate-900">No challenges match this filter</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((ch) => (
            <div
              key={ch._id}
              className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft flex flex-col justify-between hover:border-emerald-300 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                      {ch.activityType}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                      {ch.challengeMode}
                    </span>
                  </div>
                  {ch.myCompleted ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      Completed
                    </span>
                  ) : ch.isOfficial ? (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                      Official
                    </span>
                  ) : null}
                </div>

                <Link
                  to={`/challenges/${ch._id}`}
                  className="font-display text-lg font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                >
                  {ch.title}
                </Link>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {ch.description}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(ch.startDate).toLocaleDateString()} –{' '}
                      {new Date(ch.endDate).toLocaleDateString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {ch.participantsCount}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-700">
                    Target: {ch.targetValue} {ch.targetUnit} • +{ch.pointsReward} pts
                  </p>
                </div>

                {ch.isJoined && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-600">Your Progress</span>
                      <span className="text-emerald-700">
                        {ch.myProgress} / {ch.targetValue} {ch.targetUnit} ({ch.myProgressPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${ch.myProgressPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  to={`/challenges/${ch._id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-emerald-700"
                >
                  Details & Leaderboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                {ch.isJoined ? (
                  <button
                    onClick={() => handleLeave(ch._id)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                  >
                    Leave
                  </button>
                ) : (
                  <button
                    onClick={() => handleJoin(ch._id)}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    Join Challenge
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Challenge Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Create Campus Challenge
              </h3>
              <button
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Challenge Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                  placeholder="e.g., Hostel Block Evening Walkers"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 resize-none"
                  placeholder="Describe the challenge goal and invite classmates..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Activity Type
                  </label>
                  <select
                    value={form.activityType}
                    onChange={(e) => setForm({ ...form, activityType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  >
                    <option value="All Activities">All Activities</option>
                    {ACTIVITY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Mode
                  </label>
                  <select
                    value={form.challengeMode}
                    onChange={(e) => setForm({ ...form, challengeMode: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  >
                    {['Campus', 'Team', 'Friends', 'Solo'].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Target Value *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.targetValue}
                    onChange={(e) => setForm({ ...form, targetValue: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Target Unit
                  </label>
                  <select
                    value={form.targetUnit}
                    onChange={(e) => setForm({ ...form, targetUnit: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  >
                    <option value="minutes">Minutes</option>
                    <option value="sessions">Sessions</option>
                    <option value="km">Kilometers (km)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {submitting ? 'Creating...' : 'Launch Challenge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
