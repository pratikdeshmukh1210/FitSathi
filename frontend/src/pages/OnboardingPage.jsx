import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import {
  FITNESS_LEVELS,
  FITNESS_GOALS,
  DAILY_TIMES,
  PREFERRED_ACTIVITIES,
  WORKOUT_TIMES,
  AVAILABLE_FACILITIES,
  CHALLENGE_TYPES,
  GENDERS,
} from '../constants/fitness';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Logo from '../components/Logo';

const STEPS = [
  'Personal Details',
  'Goals & Schedule',
  'Activities & Access',
  'Notifications & Accessibility',
];

export default function OnboardingPage() {
  const { user, setUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'Prefer not to say',
    height: '',
    weight: '',
    college: '',
    department: '',
    fitnessLevel: 'Beginner',
    fitnessGoal: 'Stay Active',
    dailyAvailableTime: 20,
    preferredActivities: ['Walking'],
    weeklyFrequency: 3,
    preferredWorkoutTime: 'Morning',
    availableFacilities: ['No Equipment'],
    preferredChallengeType: 'Solo',
    notificationPreferences: {
      dailyReminder: true,
      challengeUpdates: true,
      weeklySummary: true,
      badgeAlerts: true,
    },
    accessibilityNeeds: {
      notes: '',
      lowImpactPreferred: false,
      reducedMotion: false,
      highContrastFocus: false,
    },
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        age: user.age ?? '',
        gender: user.gender || 'Prefer not to say',
        height: user.height ?? '',
        weight: user.weight ?? '',
        college: user.college || '',
        department: user.department || '',
        fitnessLevel: user.fitnessLevel || 'Beginner',
        fitnessGoal: user.fitnessGoal || 'Stay Active',
        dailyAvailableTime: user.dailyAvailableTime || 20,
        preferredActivities: user.preferredActivities?.length ? user.preferredActivities : ['Walking'],
        weeklyFrequency: user.weeklyFrequency || 3,
        preferredWorkoutTime: user.preferredWorkoutTime || 'Morning',
        availableFacilities: user.availableFacilities?.length
          ? user.availableFacilities
          : ['No Equipment'],
        preferredChallengeType: user.preferredChallengeType || 'Solo',
        notificationPreferences: {
          dailyReminder: user.notificationPreferences?.dailyReminder ?? true,
          challengeUpdates: user.notificationPreferences?.challengeUpdates ?? true,
          weeklySummary: user.notificationPreferences?.weeklySummary ?? true,
          badgeAlerts: user.notificationPreferences?.badgeAlerts ?? true,
        },
        accessibilityNeeds: {
          notes: user.accessibilityNeeds?.notes || '',
          lowImpactPreferred: Boolean(user.accessibilityNeeds?.lowImpactPreferred),
          reducedMotion: Boolean(user.accessibilityNeeds?.reducedMotion),
          highContrastFocus: Boolean(user.accessibilityNeeds?.highContrastFocus),
        },
      });
    }
  }, [user]);

  const toggleMulti = (field, value) => {
    setForm((prev) => {
      const current = prev[field];
      const exists = current.includes(value);
      const next = exists ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [field]: next.length > 0 ? next : [value] };
    });
  };

  const validateStep = () => {
    setError('');
    if (step === 0) {
      if (!form.name.trim()) {
        setError('Please enter your name.');
        return false;
      }
      const ageNum = Number(form.age);
      if (!ageNum || ageNum < 15 || ageNum > 90) {
        setError('Please enter a valid age between 15 and 90.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;
    setSaving(true);
    setError('');
    try {
      const { data } = await api.put('/profile/onboarding', form);
      setUser(data.user);
      addToast({
        title: 'Profile personalized!',
        description: 'Welcome to your FitSaathi Campus dashboard.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save onboarding details.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Logo />
          {user?.onboardingCompleted && (
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              Back to Dashboard
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card overflow-hidden">
          {/* Header & progress */}
          <div className="bg-slate-900 text-white px-6 sm:px-8 py-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Step {step + 1} of {STEPS.length}
                </div>
                <h1 className="font-display text-2xl font-bold mt-1">{STEPS[step]}</h1>
              </div>
              <span className="text-xs font-semibold text-slate-300">
                {Math.round(((step + 1) / STEPS.length) * 100)}% Complete
              </span>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {STEPS.map((label, idx) => (
                <div key={label} className="space-y-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      idx <= step ? 'bg-emerald-500' : 'bg-slate-700'
                    }`}
                  />
                  <span
                    className={`hidden sm:block text-[11px] font-medium truncate ${
                      idx === step ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {/* Step 1: Personal Details */}
            {step === 0 && (
              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      1. Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      2. Age *
                    </label>
                    <input
                      type="number"
                      min={15}
                      max={90}
                      required
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                      placeholder="e.g., 20"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      3. Gender <span className="text-slate-400 normal-case font-normal">(optional)</span>
                    </label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                    >
                      {GENDERS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      4. Height cm <span className="text-slate-400 normal-case font-normal">(optional)</span>
                    </label>
                    <input
                      type="number"
                      min={80}
                      max={250}
                      value={form.height}
                      onChange={(e) => setForm({ ...form, height: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                      placeholder="170"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      5. Weight kg <span className="text-slate-400 normal-case font-normal">(optional)</span>
                    </label>
                    <input
                      type="number"
                      min={25}
                      max={250}
                      value={form.weight}
                      onChange={(e) => setForm({ ...form, weight: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                      placeholder="65"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      College <span className="text-slate-400 normal-case font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={form.college}
                      onChange={(e) => setForm({ ...form, college: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                      placeholder="Your institution name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Department <span className="text-slate-400 normal-case font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                      placeholder="e.g., Computer Science"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Goals & Schedule */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    6. Current Fitness Level
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {FITNESS_LEVELS.map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => setForm({ ...form, fitnessLevel: lvl })}
                        className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                          form.fitnessLevel === lvl
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    7. Primary Fitness Goal
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {FITNESS_GOALS.map((goal) => (
                      <button
                        type="button"
                        key={goal}
                        onClick={() => setForm({ ...form, fitnessGoal: goal })}
                        className={`py-3 px-4 rounded-xl border text-left text-sm font-semibold transition-all ${
                          form.fitnessGoal === goal
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-sm'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {goal}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                      8. Daily Available Time
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {DAILY_TIMES.map((mins) => (
                        <button
                          type="button"
                          key={mins}
                          onClick={() => setForm({ ...form, dailyAvailableTime: mins })}
                          className={`py-2.5 rounded-xl border text-xs font-bold transition-all ${
                            form.dailyAvailableTime === mins
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {mins} min
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                      10. Weekly Frequency ({form.weeklyFrequency} days/week)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={7}
                      value={form.weeklyFrequency}
                      onChange={(e) => setForm({ ...form, weeklyFrequency: Number(e.target.value) })}
                      className="w-full accent-emerald-600 mt-2"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400 font-medium mt-1">
                      <span>1 day</span>
                      <span>4 days</span>
                      <span>7 days</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    11. Preferred Workout Time
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {WORKOUT_TIMES.map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setForm({ ...form, preferredWorkoutTime: t })}
                        className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all ${
                          form.preferredWorkoutTime === t
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Activities & Facilities */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    9. Preferred Activities (select one or more)
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {PREFERRED_ACTIVITIES.map((act) => {
                      const active = form.preferredActivities.includes(act);
                      return (
                        <button
                          type="button"
                          key={act}
                          onClick={() => toggleMulti('preferredActivities', act)}
                          className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                            active
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {act}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    12. Available Facilities (select all available to you)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {AVAILABLE_FACILITIES.map((fac) => {
                      const active = form.availableFacilities.includes(fac);
                      return (
                        <button
                          type="button"
                          key={fac}
                          onClick={() => toggleMulti('availableFacilities', fac)}
                          className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                            active
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {fac}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    13. Preferred Challenge Type
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {CHALLENGE_TYPES.map((ct) => (
                      <button
                        type="button"
                        key={ct}
                        onClick={() => setForm({ ...form, preferredChallengeType: ct })}
                        className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                          form.preferredChallengeType === ct
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {ct}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Notifications & Accessibility */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">
                    14. Notification Preferences
                  </label>
                  <div className="space-y-2.5">
                    {[
                      {
                        key: 'dailyReminder',
                        title: 'Daily Movement Reminder',
                        desc: 'Gentle nudge around your preferred workout time',
                      },
                      {
                        key: 'challengeUpdates',
                        title: 'Campus Challenge Updates',
                        desc: 'Milestones and teammate activity highlights',
                      },
                      {
                        key: 'weeklySummary',
                        title: 'Weekly Consistency Digest',
                        desc: 'Summary of active minutes and goal completion',
                      },
                      {
                        key: 'badgeAlerts',
                        title: 'Achievement Badge Alerts',
                        desc: 'Notify immediately when a new milestone badge unlocks',
                      },
                    ].map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={form.notificationPreferences[item.key]}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              notificationPreferences: {
                                ...form.notificationPreferences,
                                [item.key]: e.target.checked,
                              },
                            })
                          }
                          className="w-4 h-4 accent-emerald-600 rounded"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    15. Accessibility Needs{' '}
                    <span className="text-slate-400 normal-case font-normal">(optional)</span>
                  </label>
                  <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="flex flex-wrap gap-4">
                      {[
                        { key: 'lowImpactPreferred', label: 'Prefer low-impact activities' },
                        { key: 'reducedMotion', label: 'Reduced UI animations' },
                        { key: 'highContrastFocus', label: 'High-contrast focus indicators' },
                      ].map((opt) => (
                        <label key={opt.key} className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.accessibilityNeeds[opt.key]}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                accessibilityNeeds: {
                                  ...form.accessibilityNeeds,
                                  [opt.key]: e.target.checked,
                                },
                              })
                            }
                            className="w-4 h-4 accent-emerald-600 rounded"
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>

                    <textarea
                      rows={2}
                      maxLength={300}
                      value={form.accessibilityNeeds.notes}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          accessibilityNeeds: {
                            ...form.accessibilityNeeds,
                            notes: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 resize-none"
                      placeholder="Any mobility, joint, or sensory accommodations you'd like noted (completely optional)..."
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm shadow-emerald-600/25 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {saving ? 'Saving Preferences...' : 'Complete Setup'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
