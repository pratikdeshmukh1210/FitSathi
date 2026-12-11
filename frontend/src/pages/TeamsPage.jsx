import { useEffect, useState, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Users, Plus, KeyRound, ArrowRight, Clock, Shield, X } from 'lucide-react';
import api from '../api/client';
import { ACTIVITY_CATEGORIES } from '../constants/fitness';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function TeamsPage() {
  const { refreshTick } = useOutletContext();
  const { addToast, showBadgesUnlocked } = useToast();
  const { refreshUser } = useAuth();

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [codeModalOpen, setCodeModalOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    department: '',
    focusActivity: 'All Activities',
    weeklyTargetMinutes: 450,
    isPublic: true,
  });

  const loadTeams = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teams');
      setTeams(data.teams || []);
    } catch (err) {
      addToast({
        title: 'Error loading teams',
        description: err.response?.data?.message || 'Could not load teams.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams, refreshTick]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/teams', form);
      addToast({ title: 'Team created!', description: data.message });
      if (data.newlyEarnedBadges?.length) showBadgesUnlocked(data.newlyEarnedBadges);
      setCreateOpen(false);
      setForm({
        name: '',
        description: '',
        department: '',
        focusActivity: 'All Activities',
        weeklyTargetMinutes: 450,
        isPublic: true,
      });
      await refreshUser();
      loadTeams();
    } catch (err) {
      addToast({
        title: 'Could not create team',
        description: err.response?.data?.message || 'Try a different team name.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (id) => {
    try {
      const { data } = await api.post(`/teams/${id}/join`);
      addToast({ title: 'Joined team!', description: data.message });
      if (data.newlyEarnedBadges?.length) showBadgesUnlocked(data.newlyEarnedBadges);
      await refreshUser();
      loadTeams();
    } catch (err) {
      addToast({
        title: 'Join failed',
        description: err.response?.data?.message || 'Unable to join team.',
        type: 'error',
      });
    }
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/teams/join-by-code', { inviteCode });
      addToast({ title: 'Joined team!', description: data.message });
      if (data.newlyEarnedBadges?.length) showBadgesUnlocked(data.newlyEarnedBadges);
      setCodeModalOpen(false);
      setInviteCode('');
      await refreshUser();
      loadTeams();
    } catch (err) {
      addToast({
        title: 'Invalid code',
        description: err.response?.data?.message || 'No team found with that invite code.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const myTeams = teams.filter((t) => t.isMember);
  const otherTeams = teams.filter((t) => !t.isMember);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Teams & Campus Community
          </h2>
          <p className="text-sm text-slate-500">
            Collaborate with hostel mates, classmates, or department squads to hit weekly activity
            goals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setCodeModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
          >
            <KeyRound className="w-4 h-4" />
            Join with Code
          </button>
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Team
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">Loading campus teams...</div>
      ) : (
        <>
          {/* My Teams */}
          <section className="space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Your Teams ({myTeams.length})
            </h3>
            {myTeams.length === 0 ? (
              <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  You haven&apos;t joined a team yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Join a public campus team below or create your own squad to unlock the &ldquo;Team
                  Player&rdquo; badge!
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {myTeams.map((team) => (
                  <TeamCard key={team._id} team={team} onJoin={handleJoin} />
                ))}
              </div>
            )}
          </section>

          {/* Discover Teams */}
          <section className="space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Discover Campus Teams ({otherTeams.length})
            </h3>
            {otherTeams.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                No other teams available right now. Create a new one!
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {otherTeams.map((team) => (
                  <TeamCard key={team._id} team={team} onJoin={handleJoin} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Create Team Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">Create a Campus Team</h3>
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
                  Team Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                  placeholder="e.g., Hostel 4 Morning Walkers"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm resize-none"
                  placeholder="What is your team's vibe or weekly focus?"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Department / Group
                  </label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    placeholder="e.g., CSE / Open Campus"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Focus Activity
                  </label>
                  <select
                    value={form.focusActivity}
                    onChange={(e) => setForm({ ...form, focusActivity: e.target.value })}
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
              </div>

              <div className="grid grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Weekly Team Target (min)
                  </label>
                  <input
                    type="number"
                    min={60}
                    max={20000}
                    value={form.weeklyTargetMinutes}
                    onChange={(e) =>
                      setForm({ ...form, weeklyTargetMinutes: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2.5 pt-5 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublic}
                    onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  Public (anyone can join)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  {submitting ? 'Creating...' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join by Code Modal */}
      {codeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">Join via Invite Code</h3>
              <button
                onClick={() => setCodeModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleJoinByCode} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  6-Character Team Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-center font-mono text-base font-bold tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                  placeholder="STRIDE"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                {submitting ? 'Joining...' : 'Join Team'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TeamCard({ team, onJoin }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-soft flex flex-col justify-between hover:border-emerald-300 transition-all">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
            {team.focusActivity}
          </span>
          <div className="flex items-center gap-1.5">
            {team.isLeader && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-semibold">
                <Shield className="w-3 h-3 text-emerald-400" />
                Leader
              </span>
            )}
            <span className="text-[11px] font-semibold text-slate-500">
              {team.department || 'Open Campus'}
            </span>
          </div>
        </div>

        <Link
          to={`/teams/${team._id}`}
          className="font-display text-lg font-bold text-slate-900 hover:text-emerald-700 transition-colors"
        >
          {team.name}
        </Link>
        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 line-clamp-2">
          {team.description || 'Active campus fitness group.'}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-500 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Members
            </span>
            <p className="font-bold text-slate-900 mt-0.5">{team.membersCount}</p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> This Week
            </span>
            <p className="font-bold text-emerald-700 mt-0.5">{team.stats?.weeklyMinutes || 0} min</p>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
            <span>Weekly Team Target</span>
            <span>{team.weeklyProgressPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${team.weeklyProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <Link
          to={`/teams/${team._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-emerald-700"
        >
          Open Team Hub
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        {team.isMember ? (
          <span className="text-xs font-semibold text-emerald-600">Member ✓</span>
        ) : team.isPublic ? (
          <button
            onClick={() => onJoin(team._id)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            Join Team
          </button>
        ) : (
          <span className="text-[11px] font-semibold text-slate-400">Invite Only</span>
        )}
      </div>
    </div>
  );
}
