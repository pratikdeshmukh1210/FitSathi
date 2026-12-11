import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Save, Lock, ShieldCheck, Bell, Accessibility, User } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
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

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        college: user.college || '',
        department: user.department || '',
        bio: user.bio || '',
        age: user.age ?? '',
        gender: user.gender || 'Prefer not to say',
        height: user.height ?? '',
        weight: user.weight ?? '',
        fitnessLevel: user.fitnessLevel || 'Beginner',
        fitnessGoal: user.fitnessGoal || 'Stay Active',
        dailyAvailableTime: user.dailyAvailableTime || 20,
        preferredActivities: user.preferredActivities || ['Walking'],
        weeklyFrequency: user.weeklyFrequency || 3,
        preferredWorkoutTime: user.preferredWorkoutTime || 'Morning',
        availableFacilities: user.availableFacilities || ['No Equipment'],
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

  if (!form) return null;

  const toggleMulti = (field, val) => {
    setForm((prev) => {
      const curr = prev[field];
      const next = curr.includes(val) ? curr.filter((x) => x !== val) : [...curr, val];
      return { ...prev, [field]: next.length ? next : [val] };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/profile', form);
      setUser(data.user);
      addToast({ title: 'Profile & preferences saved!' });
    } catch (err) {
      addToast({
        title: 'Save failed',
        description: err.response?.data?.message || 'Could not update profile.',
        type: 'error',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) {
      addToast({
        title: 'Password too short',
        description: 'New password must be at least 6 characters.',
        type: 'error',
      });
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      addToast({
        title: 'Passwords do not match',
        type: 'error',
      });
      return;
    }

    setSavingPassword(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      addToast({ title: 'Password updated', description: data.message });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      addToast({
        title: 'Password update failed',
        description: err.response?.data?.message || 'Incorrect current password.',
        type: 'error',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Profile Card */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} color={user?.avatarColor} size="xl" />
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">{user?.name}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1.5 text-xs font-semibold text-emerald-700">
              <span>{user?.fitnessLevel}</span>
              <span>•</span>
              <span>{user?.stats?.fairPoints || 0} Fair Points</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-sm font-semibold self-start sm:self-center transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {/* Main Profile & Preferences Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Personal Details */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <User className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Personal Details
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                College
              </label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Department
              </label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Age
              </label>
              <input
                type="number"
                min={15}
                max={90}
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Gender (optional)
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  min={80}
                  max={250}
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  min={25}
                  max={250}
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Short Bio (private to your profile)
            </label>
            <textarea
              rows={2}
              maxLength={280}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm resize-none"
              placeholder="Your campus fitness motivation..."
            />
          </div>
        </div>

        {/* Fitness Preferences */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Fitness Preferences
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Fitness Level
              </label>
              <select
                value={form.fitnessLevel}
                onChange={(e) => setForm({ ...form, fitnessLevel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {FITNESS_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Fitness Goal
              </label>
              <select
                value={form.fitnessGoal}
                onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {FITNESS_GOALS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Daily Available Time
              </label>
              <select
                value={form.dailyAvailableTime}
                onChange={(e) => setForm({ ...form, dailyAvailableTime: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {DAILY_TIMES.map((t) => (
                  <option key={t} value={t}>
                    {t} minutes
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Preferred Time
              </label>
              <select
                value={form.preferredWorkoutTime}
                onChange={(e) => setForm({ ...form, preferredWorkoutTime: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {WORKOUT_TIMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">
                Preferred Activities
              </label>
              <div className="flex flex-wrap gap-2">
                {PREFERRED_ACTIVITIES.map((act) => (
                  <button
                    type="button"
                    key={act}
                    onClick={() => toggleMulti('preferredActivities', act)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                      form.preferredActivities.includes(act)
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">
                Available Facilities
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_FACILITIES.map((fac) => (
                  <button
                    type="button"
                    key={fac}
                    onClick={() => toggleMulti('availableFacilities', fac)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                      form.availableFacilities.includes(fac)
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {fac}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Weekly Frequency ({form.weeklyFrequency} days/week)
              </label>
              <input
                type="range"
                min={1}
                max={7}
                value={form.weeklyFrequency}
                onChange={(e) => setForm({ ...form, weeklyFrequency: Number(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Preferred Challenge Type
              </label>
              <select
                value={form.preferredChallengeType}
                onChange={(e) => setForm({ ...form, preferredChallengeType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {CHALLENGE_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Notifications & Accessibility */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Bell className="w-4 h-4 text-emerald-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Notification Preferences
              </h3>
            </div>
            {[
              { key: 'dailyReminder', label: 'Daily workout reminders' },
              { key: 'challengeUpdates', label: 'Campus challenge updates' },
              { key: 'weeklySummary', label: 'Weekly consistency summary' },
              { key: 'badgeAlerts', label: 'New badge earned alerts' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between text-sm text-slate-700 py-1 cursor-pointer"
              >
                <span>{item.label}</span>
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

          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Accessibility className="w-4 h-4 text-emerald-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Accessibility Preferences
              </h3>
            </div>
            {[
              { key: 'lowImpactPreferred', label: 'Prefer low-impact routines' },
              { key: 'reducedMotion', label: 'Reduced motion & animations' },
              { key: 'highContrastFocus', label: 'High-contrast focus indicators' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between text-sm text-slate-700 py-1 cursor-pointer"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={form.accessibilityNeeds[item.key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      accessibilityNeeds: {
                        ...form.accessibilityNeeds,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
              </label>
            ))}
            <textarea
              rows={2}
              value={form.accessibilityNeeds.notes}
              onChange={(e) =>
                setForm({
                  ...form,
                  accessibilityNeeds: { ...form.accessibilityNeeds, notes: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs resize-none mt-2"
              placeholder="Optional accessibility notes (private)..."
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm shadow-emerald-600/20"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving Changes...' : 'Save Profile & Settings'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft space-y-4"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Lock className="w-4 h-4 text-emerald-600" />
          <h3 className="font-display text-base font-bold text-slate-900">Change Password</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <input
            type="password"
            required
            placeholder="Current password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="New password (min 6 chars)"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="password"
            required
            placeholder="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
