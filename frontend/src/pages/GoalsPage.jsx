import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Target, Plus, Pencil, Trash2, CheckCircle2, Clock, X } from 'lucide-react';
import api from '../api/client';
import { ACTIVITY_CATEGORIES } from '../constants/fitness';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function GoalsPage() {
  const { refreshTick } = useOutletContext();
  const { addToast, showBadgesUnlocked } = useToast();
  const { refreshUser } = useAuth();

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all'); // all | pending | completed

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState({
    title: '',
    preferredActivity: 'All Activities',
    targetDuration: 150,
    targetSessions: 4,
  });
  const [saving, setSaving] = useState(false);

  const loadGoals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/goals');
      setGoals(data.goals || []);
    } catch (err) {
      addToast({
        title: 'Error loading goals',
        description: err.response?.data?.message || 'Could not load fitness goals.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals, refreshTick]);

  const openCreate = () => {
    setEditingGoal(null);
    setForm({
      title: 'Weekly Movement Target',
      preferredActivity: 'All Activities',
      targetDuration: 120,
      targetSessions: 4,
    });
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setEditingGoal(g);
    setForm({
      title: g.title,
      preferredActivity: g.preferredActivity,
      targetDuration: g.targetDuration,
      targetSessions: g.targetSessions,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = editingGoal
        ? await api.put(`/goals/${editingGoal._id}`, form)
        : await api.post('/goals', form);

      addToast({ title: editingGoal ? 'Goal updated!' : 'Weekly goal created!' });
      if (data.newlyEarnedBadges?.length) {
        showBadgesUnlocked(data.newlyEarnedBadges);
      }
      setModalOpen(false);
      await refreshUser();
      loadGoals();
    } catch (err) {
      addToast({
        title: 'Could not save goal',
        description: err.response?.data?.message || 'Validation error.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/goals/${id}`);
      addToast({ title: 'Goal removed' });
      await refreshUser();
      loadGoals();
    } catch (err) {
      addToast({
        title: 'Delete failed',
        description: err.response?.data?.message || 'Could not delete goal.',
        type: 'error',
      });
    }
  };

  const filtered = goals.filter((g) => (tab === 'all' ? true : g.status === tab));
  const completedCount = goals.filter((g) => g.status === 'completed').length;
  const pendingCount = goals.filter((g) => g.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Personal Weekly Fitness Goals
          </h2>
          <p className="text-sm text-slate-500">
            Progress is automatically calculated from your self-reported activities each week.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Set Weekly Goal
        </button>
      </div>

      {/* Summary & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 shadow-soft">
          {[
            { key: 'all', label: `All (${goals.length})` },
            { key: 'pending', label: `Pending (${pendingCount})` },
            { key: 'completed', label: `Completed (${completedCount})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                tab === t.key
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading goals...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-12 text-center">
          <Target className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-900">No goals in this view</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Set a realistic weekly duration and session target tailored to your campus routine.
          </p>
          <button
            onClick={openCreate}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
          >
            <Plus className="w-4 h-4" />
            Create Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((g) => {
            const p = g.progress || {};
            const isCompleted = g.status === 'completed';
            return (
              <div
                key={g._id}
                className={`rounded-2xl bg-white border p-6 shadow-soft transition-all ${
                  isCompleted ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {isCompleted ? 'Completed' : 'In Progress'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {g.preferredActivity}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
                      {g.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Week of {new Date(g.weekStartDate).toLocaleDateString()} –{' '}
                      {new Date(g.weekEndDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEdit(g)}
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                      title="Edit goal"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(g._id)}
                      className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bars */}
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-600">Weekly Duration</span>
                      <span className="text-slate-900">
                        {p.currentDuration || 0} / {g.targetDuration} min ({p.durationPct || 0}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${p.durationPct || 0}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-600">Weekly Sessions</span>
                      <span className="text-slate-900">
                        {p.currentSessions || 0} / {g.targetSessions} sessions ({p.sessionsPct || 0}
                        %)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-teal-500 rounded-full transition-all duration-500"
                        style={{ width: `${p.sessionsPct || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingGoal ? 'Update Fitness Goal' : 'Create Weekly Goal'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Goal Title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                  placeholder="e.g., Morning Walk Routine"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Preferred Activity
                </label>
                <select
                  value={form.preferredActivity}
                  onChange={(e) => setForm({ ...form, preferredActivity: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                >
                  <option value="All Activities">All Activities</option>
                  {ACTIVITY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Weekly Minutes
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={3000}
                    required
                    value={form.targetDuration}
                    onChange={(e) => setForm({ ...form, targetDuration: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Target Sessions
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={21}
                    required
                    value={form.targetSessions}
                    onChange={(e) => setForm({ ...form, targetSessions: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {saving ? 'Saving...' : editingGoal ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
