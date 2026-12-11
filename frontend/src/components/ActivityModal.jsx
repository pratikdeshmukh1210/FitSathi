import { useState, useEffect } from 'react';
import { X, Info, Clock, MapPin, FileText, Activity } from 'lucide-react';
import { ACTIVITY_CATEGORIES } from '../constants/fitness';
import api from '../api/client';
import { useToast } from '../context/ToastContext';

function formatDateInput(dateVal) {
  const d = dateVal ? new Date(dateVal) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function ActivityModal({ isOpen, onClose, initialActivity = null, onSaved }) {
  const { addToast, showBadgesUnlocked } = useToast();
  const isEditing = Boolean(initialActivity);

  const [form, setForm] = useState({
    activityType: 'Walking',
    duration: 20,
    date: formatDateInput(),
    distance: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialActivity) {
      setForm({
        activityType: initialActivity.activityType || 'Walking',
        duration: initialActivity.duration || 20,
        date: formatDateInput(initialActivity.date),
        distance: initialActivity.distance ?? '',
        notes: initialActivity.notes || '',
      });
    } else {
      setForm({
        activityType: 'Walking',
        duration: 20,
        date: formatDateInput(),
        distance: '',
        notes: '',
      });
    }
    setError('');
  }, [initialActivity, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const dur = Number(form.duration);
    if (!dur || dur < 1 || dur > 600) {
      setError('Please enter a duration between 1 and 600 minutes.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        activityType: form.activityType,
        duration: dur,
        date: form.date,
        distance: form.distance === '' ? null : Number(form.distance),
        notes: form.notes,
      };

      const { data } = isEditing
        ? await api.put(`/activities/${initialActivity._id}`, payload)
        : await api.post('/activities', payload);

      addToast({
        title: isEditing ? 'Activity updated' : 'Activity logged!',
        description: `${form.activityType} • ${dur} mins (Self-Reported)`,
      });

      if (data.newlyEarnedBadges?.length) {
        showBadgesUnlocked(data.newlyEarnedBadges);
      }

      onSaved?.(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save activity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              {isEditing ? 'Edit Activity' : 'Log Physical Activity'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Every movement counts toward your goals & consistency streak.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200/80 px-3.5 py-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Manually logged entries are saved and displayed as{' '}
              <strong className="font-semibold">Self-Reported</strong> (not wearable-verified).
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Activity Category
            </label>
            <div className="relative">
              <Activity className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={form.activityType}
                onChange={(e) => setForm({ ...form, activityType: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
              >
                {ACTIVITY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Duration (minutes) *
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="number"
                  min={1}
                  max={600}
                  required
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                  placeholder="20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Date *
              </label>
              <input
                type="date"
                required
                value={form.date}
                max={formatDateInput()}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Distance in km <span className="text-slate-400 normal-case font-normal">(optional)</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="number"
                step="0.1"
                min={0}
                max={500}
                value={form.distance}
                onChange={(e) => setForm({ ...form, distance: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                placeholder="e.g., 2.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Notes <span className="text-slate-400 normal-case font-normal">(optional)</span>
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <textarea
                rows={2}
                maxLength={500}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 resize-none"
                placeholder="How did the session feel? Any campus route or partner?"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Log Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
