import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useOutletContext } from 'react-router-dom';
import { ArrowLeft, Trophy, Users, Calendar, CheckCircle2, Medal } from 'lucide-react';
import api from '../api/client';
import Avatar from '../components/Avatar';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function ChallengeDetailPage() {
  const { id } = useParams();
  const { refreshTick } = useOutletContext();
  const { addToast, showBadgesUnlocked } = useToast();
  const { refreshUser } = useAuth();

  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/challenges/${id}`);
      setChallenge(data.challenge);
    } catch (err) {
      addToast({
        title: 'Challenge not found',
        description: err.response?.data?.message || 'Unable to load challenge details.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail, refreshTick]);

  const toggleJoin = async () => {
    if (!challenge) return;
    try {
      const endpoint = challenge.isJoined
        ? `/challenges/${challenge._id}/leave`
        : `/challenges/${challenge._id}/join`;
      const { data } = await api.post(endpoint);
      addToast({ title: challenge.isJoined ? 'Left challenge' : 'Joined challenge!', description: data.message });
      if (data.newlyEarnedBadges?.length) showBadgesUnlocked(data.newlyEarnedBadges);
      await refreshUser();
      loadDetail();
    } catch (err) {
      addToast({
        title: 'Action failed',
        description: err.response?.data?.message || 'Please try again.',
        type: 'error',
      });
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading challenge details...</div>;
  }

  if (!challenge) {
    return (
      <div className="p-8 text-center">
        <p className="font-semibold text-slate-800">Challenge not found.</p>
        <Link to="/challenges" className="text-sm font-semibold text-emerald-600 mt-2 inline-block">
          ← Back to Challenges
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/challenges"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Challenges
      </Link>

      {/* Header Card */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                {challenge.activityType}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                {challenge.challengeMode} Mode
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold">
                +{challenge.pointsReward} Points
              </span>
              {challenge.myCompleted && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Completed!
                </span>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {challenge.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{challenge.description}</p>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                {new Date(challenge.startDate).toLocaleDateString()} –{' '}
                {new Date(challenge.endDate).toLocaleDateString()}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-emerald-500" />
                Goal: {challenge.targetValue} {challenge.targetUnit}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" />
                {challenge.participantsCount} participants ({challenge.completedCount} completed)
              </span>
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-3 shrink-0">
            <button
              onClick={toggleJoin}
              className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                challenge.isJoined
                  ? 'border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'
              }`}
            >
              {challenge.isJoined ? 'Leave Challenge' : 'Join Challenge'}
            </button>
          </div>
        </div>

        {challenge.isJoined && (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="flex justify-between text-sm font-semibold mb-2">
              <span className="text-slate-700">Your Individual Progress</span>
              <span className="text-emerald-700">
                {challenge.myProgress} / {challenge.targetValue} {challenge.targetUnit} (
                {challenge.myProgressPct}%)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${challenge.myProgressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Challenge Leaderboard & Participants */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Medal className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Challenge Participants & Leaderboard
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {challenge.leaderboard?.length || 0} participants
          </span>
        </div>

        {!challenge.leaderboard?.length ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No participants yet. Be the first to join!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {challenge.leaderboard.map((row, idx) => (
              <div
                key={row.user.id}
                className="px-6 py-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-800'
                        : idx === 1
                          ? 'bg-slate-200 text-slate-800'
                          : idx === 2
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <Avatar name={row.user.name} color={row.user.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {row.user.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {row.user.fitnessLevel}
                      {row.user.department ? ` • ${row.user.department}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="hidden sm:block w-36">
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${row.progressPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">
                      {row.progress} {challenge.targetUnit}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-600">
                      {row.completed ? 'Completed ✓' : `${row.progressPct}%`}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
