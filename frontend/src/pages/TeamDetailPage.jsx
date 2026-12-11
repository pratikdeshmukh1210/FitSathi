import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Shield,
  Clock,
  Trophy,
  Trash2,
  Pencil,
  UserMinus,
  Copy,
  X,
} from 'lucide-react';
import api from '../api/client';
import Avatar from '../components/Avatar';
import { ACTIVITY_CATEGORIES } from '../constants/fitness';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function TeamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshTick } = useOutletContext();
  const { addToast } = useToast();
  const { user, refreshUser } = useAuth();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    department: '',
    focusActivity: 'All Activities',
    weeklyTargetMinutes: 450,
    isPublic: true,
  });

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/teams/${id}`);
      setTeam(data.team);
      setEditForm({
        name: data.team.name,
        description: data.team.description || '',
        department: data.team.department || '',
        focusActivity: data.team.focusActivity || 'All Activities',
        weeklyTargetMinutes: data.team.weeklyTargetMinutes || 450,
        isPublic: data.team.isPublic,
      });
    } catch (err) {
      addToast({
        title: 'Error loading team',
        description: err.response?.data?.message || 'Team not found.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam, refreshTick]);

  const handleJoin = async () => {
    try {
      const { data } = await api.post(`/teams/${id}/join`);
      addToast({ title: 'Joined team!', description: data.message });
      await refreshUser();
      loadTeam();
    } catch (err) {
      addToast({
        title: 'Could not join',
        description: err.response?.data?.message || 'Try again.',
        type: 'error',
      });
    }
  };

  const handleLeave = async () => {
    try {
      const { data } = await api.post(`/teams/${id}/leave`);
      addToast({ title: 'Left team', description: data.message });
      await refreshUser();
      loadTeam();
    } catch (err) {
      addToast({
        title: 'Could not leave',
        description: err.response?.data?.message || 'Try again.',
        type: 'error',
      });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/teams/${id}`, editForm);
      addToast({ title: 'Team updated!' });
      setEditOpen(false);
      loadTeam();
    } catch (err) {
      addToast({
        title: 'Update failed',
        description: err.response?.data?.message || 'Only team leaders can edit.',
        type: 'error',
      });
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await api.delete(`/teams/${id}/members/${memberId}`);
      addToast({ title: 'Member removed' });
      loadTeam();
    } catch (err) {
      addToast({
        title: 'Action failed',
        description: err.response?.data?.message || 'Only leaders can remove members.',
        type: 'error',
      });
    }
  };

  const handleDeleteTeam = async () => {
    try {
      await api.delete(`/teams/${id}`);
      addToast({ title: 'Team deleted' });
      navigate('/teams');
    } catch (err) {
      addToast({
        title: 'Delete failed',
        description: err.response?.data?.message || 'Only leaders can delete.',
        type: 'error',
      });
    }
  };

  const copyCode = () => {
    if (team?.inviteCode) {
      navigator.clipboard?.writeText(team.inviteCode);
      addToast({ title: 'Invite code copied!', description: team.inviteCode });
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading team hub...</div>;
  }

  if (!team) {
    return (
      <div className="p-8 text-center">
        <p className="font-semibold text-slate-800">Team not found.</p>
        <Link to="/teams" className="text-sm font-semibold text-emerald-600 mt-2 inline-block">
          ← Back to Teams
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/teams"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Teams
      </Link>

      {/* Team Hero */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                {team.focusActivity}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                {team.department || 'Open Campus'}
              </span>
              {team.isLeader && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  Team Leader
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {team.name}
            </h2>
            <p className="text-sm text-slate-600">{team.description || 'Campus fitness squad.'}</p>

            {team.isMember && team.inviteCode && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                <span>Invite Code:</span>
                <code className="font-mono font-bold text-emerald-700">{team.inviteCode}</code>
                <button onClick={copyCode} className="text-slate-500 hover:text-slate-900">
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {team.isLeader ? (
              <>
                <button
                  onClick={() => setEditOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Pencil className="w-4 h-4" />
                  Manage Team
                </button>
                <button
                  onClick={handleDeleteTeam}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-sm font-semibold"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Team
                </button>
              </>
            ) : team.isMember ? (
              <button
                onClick={handleLeave}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700"
              >
                Leave Team
              </button>
            ) : team.isPublic ? (
              <button
                onClick={handleJoin}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                Join Team
              </button>
            ) : null}
          </div>
        </div>

        {/* Team Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Members</p>
            <p className="font-display text-xl font-bold text-slate-900 mt-0.5">
              {team.membersCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Weekly Minutes</p>
            <p className="font-display text-xl font-bold text-emerald-700 mt-0.5">
              {team.stats?.weeklyMinutes || 0} min
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">All-Time Minutes</p>
            <p className="font-display text-xl font-bold text-slate-900 mt-0.5">
              {team.stats?.totalMinutes || 0} min
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Weekly Sessions</p>
            <p className="font-display text-xl font-bold text-slate-900 mt-0.5">
              {team.stats?.weeklySessions || 0}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span className="text-slate-600">Weekly Team Progress</span>
            <span className="text-emerald-700">
              {team.stats?.weeklyMinutes || 0} / {team.weeklyTargetMinutes} min (
              {team.weeklyProgressPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${team.weeklyProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Members + Team Challenges */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Team Members & Weekly Contributions
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {team.members?.map((m) => (
              <div key={m.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={m.name} color={m.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-slate-900 truncate">{m.name}</p>
                      {m.role === 'leader' && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-semibold">
                          Leader
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {m.fitnessLevel} • {m.currentStreak} day streak
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-700">{m.weeklyMinutes} min</p>
                    <p className="text-[11px] text-slate-500">{m.weeklySessions} sessions</p>
                  </div>
                  {team.isLeader && m.id !== user?.id && m.role !== 'leader' && (
                    <button
                      onClick={() => handleRemoveMember(m.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Remove member"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Active Team Challenges
            </h3>
          </div>
          {!team.teamChallenges?.length ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Members haven&apos;t joined campus challenges yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {team.teamChallenges.map((ch) => (
                <Link
                  key={ch._id}
                  to={`/challenges/${ch._id}`}
                  className="block px-6 py-4 hover:bg-slate-50 transition-colors"
                >
                  <p className="font-semibold text-sm text-slate-900">{ch.title}</p>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-1">
                    <span>
                      {ch.participatingMembers} team members joined ({ch.completedMembers} completed)
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {ch.combinedProgress} {ch.targetUnit} combined
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Team Modal (Leader Only) */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">Manage Team</h3>
              <button
                onClick={() => setEditOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Focus Activity
                  </label>
                  <select
                    value={editForm.focusActivity}
                    onChange={(e) => setEditForm({ ...editForm, focusActivity: e.target.value })}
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
                    Weekly Target (min)
                  </label>
                  <input
                    type="number"
                    min={60}
                    value={editForm.weeklyTargetMinutes}
                    onChange={(e) =>
                      setEditForm({ ...editForm, weeklyTargetMinutes: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editForm.isPublic}
                  onChange={(e) => setEditForm({ ...editForm, isPublic: e.target.checked })}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                Allow anyone on campus to join publicly
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
