import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  Eye,
  Clock,
  Calendar,
  MapPin,
  Zap,
  X,
  Info,
} from 'lucide-react';
import api from '../api/client';
import { ACTIVITY_CATEGORIES } from '../constants/fitness';
import ActivityModal from '../components/ActivityModal';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function ActivitiesPage() {
  const { refreshTick } = useOutletContext();
  const { addToast } = useToast();
  const { refreshUser } = useAuth();

  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    activityType: 'All',
    startDate: '',
    endDate: '',
    search: '',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [viewingActivity, setViewingActivity] = useState(null);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.activityType !== 'All') params.activityType = filters.activityType;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.search.trim()) params.search = filters.search.trim();

      const { data } = await api.get('/activities', { params });
      setActivities(data.activities || []);
      setSummary(data.summary || {});
    } catch (err) {
      addToast({
        title: 'Failed to load activities',
        description: err.response?.data?.message || 'Please try again.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [filters, addToast]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities, refreshTick]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/activities/${id}`);
      addToast({ title: 'Activity deleted' });
      await refreshUser();
      loadActivities();
    } catch (err) {
      addToast({
        title: 'Delete failed',
        description: err.response?.data?.message || 'Could not delete activity.',
        type: 'error',
      });
    }
  };

  const resetFilters = () => {
    setFilters({ activityType: 'All', startDate: '', endDate: '', search: '' });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Activity History & Summaries
          </h2>
          <p className="text-sm text-slate-500">
            All manually entered sessions are transparently labelled as{' '}
            <span className="font-semibold text-amber-700">Self-Reported</span>.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingActivity(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add Activity
        </button>
      </div>

      {/* Weekly / Monthly / Total Summaries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            This Week
          </p>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {summary.weeklyDuration || 0}{' '}
            <span className="text-sm font-semibold text-slate-400">min</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">{summary.weeklySessions || 0} sessions</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            This Month
          </p>
          <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">
            {summary.monthlyDuration || 0}{' '}
            <span className="text-sm font-semibold text-slate-400">min</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">{summary.monthlySessions || 0} sessions</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Logged Duration
          </p>
          <p className="font-display text-2xl font-extrabold text-emerald-700 mt-2">
            {summary.totalDuration || 0}{' '}
            <span className="text-sm font-semibold text-emerald-500">min</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">{summary.totalSessions || 0} total activities</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Est. Calories Burned
          </p>
          <div className="flex items-baseline gap-2 mt-2">
            <p className="font-display text-2xl font-extrabold text-slate-900">
              ~{summary.totalEstimatedCalories || 0}
            </p>
            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold uppercase text-slate-600">
              Estimate
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">All-time MET-based estimate</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-soft">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          <Filter className="w-3.5 h-3.5" />
          Filter Activities
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={filters.activityType}
            onChange={(e) => setFilters({ ...filters, activityType: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
          >
            <option value="All">All Categories</option>
            {ACTIVITY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
            aria-label="Filter start date"
          />

          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
            aria-label="Filter end date"
          />

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search notes..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
            />
          </div>

          <button
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Activity List */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800">
            Showing {activities.length} {activities.length === 1 ? 'activity' : 'activities'} (
            {summary.filteredDuration || 0} mins)
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading activity records...</div>
        ) : activities.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold text-slate-800">No matching activities found</p>
            <p className="text-sm text-slate-500 mt-1">
              Adjust your filters or log a new self-reported workout.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activities.map((act) => (
              <div
                key={act._id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-display font-bold text-slate-900">
                      {act.activityType}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                      Self-Reported
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(act.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Clock className="w-3.5 h-3.5" />
                      {act.duration} mins
                    </span>
                    {act.distance ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {act.distance} km
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      ~{act.estimatedCalories || 0} kcal (Est.)
                    </span>
                  </div>
                  {act.notes && (
                    <p className="text-xs text-slate-600 truncate max-w-2xl">{act.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setViewingActivity(act)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    title="View details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingActivity(act);
                      setModalOpen(true);
                    }}
                    className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors"
                    title="Edit activity"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(act._id)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
                    title="Delete activity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Activity Modal */}
      <ActivityModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingActivity(null);
        }}
        initialActivity={editingActivity}
        onSaved={async () => {
          await refreshUser();
          loadActivities();
        }}
      />

      {/* Activity Details Modal */}
      {viewingActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-display font-bold text-lg text-slate-900">Activity Details</h3>
              <button
                onClick={() => setViewingActivity(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-extrabold text-slate-900">
                  {viewingActivity.activityType}
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                  Self-Reported
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Duration</p>
                  <p className="font-bold text-slate-900 mt-0.5">{viewingActivity.duration} minutes</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Date</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {new Date(viewingActivity.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Distance</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {viewingActivity.distance ? `${viewingActivity.distance} km` : 'Not specified'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Est. Calories</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    ~{viewingActivity.estimatedCalories || 0} kcal (Estimate)
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 mb-1">Session Notes</p>
                <p className="text-sm text-slate-700">
                  {viewingActivity.notes || 'No notes recorded for this session.'}
                </p>
              </div>

              <div className="flex items-start gap-2 text-xs text-slate-500">
                <Info className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
                <span>
                  This entry was manually self-reported by you. Calorie output is an approximate
                  MET calculation.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
