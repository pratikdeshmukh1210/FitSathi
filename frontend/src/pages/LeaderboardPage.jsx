import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Medal, Flame, Users, Info, Trophy, Sparkles } from 'lucide-react';
import api from '../api/client';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { key: 'fairPoints', label: 'Fair Consistency Points', unit: 'pts' },
  { key: 'weeklyMinutes', label: 'Weekly Minutes', unit: 'min' },
  { key: 'completedActivities', label: 'Completed Activities', unit: 'sessions' },
  { key: 'challengePoints', label: 'Challenge Points', unit: 'pts' },
  { key: 'teams', label: 'Team Performance', unit: 'pts' },
];

export default function LeaderboardPage() {
  const { refreshTick } = useOutletContext();
  const { user } = useAuth();
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('fairPoints');

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leaderboard');
      setBoard(data);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard, refreshTick]);

  const currentTabMeta = TABS.find((t) => t.key === activeTab) || TABS[0];
  const currentData = board?.[activeTab] || { list: [] };

  const myRankInfo =
    activeTab === 'teams' ? board?.teams?.myTeamRank : currentData.myRank;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Campus Leaderboards</h2>
          <p className="text-sm text-slate-500">
            Inclusive rankings celebrating daily consistency, teamwork, and personal commitment.
          </p>
        </div>
      </div>

      {/* Current User Ranking Banner */}
      {!loading && board && (
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={user?.name} color={user?.avatarColor} size="lg" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Your Current Ranking • {currentTabMeta.label}
              </p>
              <p className="font-display text-2xl font-extrabold mt-0.5">
                {myRankInfo
                  ? `#${myRankInfo.rank}`
                  : activeTab === 'teams'
                    ? 'Join a team to rank'
                    : 'Unranked'}
                {myRankInfo && activeTab !== 'teams' && (
                  <span className="text-sm font-medium text-slate-300 ml-2">
                    of {currentData.totalParticipants} students
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-slate-400">Score</p>
              <p className="font-display text-xl font-bold text-emerald-400">
                {activeTab === 'teams'
                  ? myRankInfo
                    ? `${myRankInfo.teamScore} pts`
                    : '—'
                  : `${myRankInfo?.value ?? 0} ${currentTabMeta.unit}`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Streak</p>
              <p className="font-display text-xl font-bold text-amber-400 inline-flex items-center gap-1">
                <Flame className="w-4 h-4" />
                {user?.stats?.currentStreak || 0}d
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Fair Points Philosophy Callout */}
      {board?.scoringPhilosophy && (
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-emerald-950">
                {board.scoringPhilosophy.title}
              </h3>
              <ul className="mt-1.5 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-emerald-900/90">
                {board.scoringPhilosophy.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === t.key
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Rankings Table */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-soft overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading rankings...</div>
        ) : activeTab === 'teams' ? (
          board?.teams?.list?.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No campus teams ranked yet. Create a team to compete!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {board.teams.list.map((team) => (
                <div
                  key={team.id}
                  className={`px-6 py-4 flex items-center justify-between gap-4 ${
                    team.isMyTeam ? 'bg-emerald-50/60' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <RankBadge rank={team.rank} />
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm text-slate-900 truncate">{team.name}</p>
                        {team.isMyTeam && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold">
                            Your Team
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {team.department || 'Open Campus'} • {team.membersCount} members (
                        {team.activeMembersCount} active this week)
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-display font-bold text-base text-slate-900">
                      {team.teamScore} pts
                    </p>
                    <p className="text-xs text-emerald-700 font-medium">
                      {team.weeklyMinutes} min this week
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : currentData.list?.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No student records yet. Log an activity to appear on the leaderboard!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {currentData.list.map((row) => (
              <div
                key={row.user.id}
                className={`px-6 py-4 flex items-center justify-between gap-4 ${
                  row.isCurrentUser ? 'bg-emerald-50/70' : ''
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <RankBadge rank={row.rank} />
                  <Avatar name={row.user.name} color={row.user.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-slate-900 truncate">
                        {row.user.name}
                      </p>
                      {row.isCurrentUser && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-semibold">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {row.user.fitnessLevel}
                      {row.user.department ? ` • ${row.user.department}` : ''} •{' '}
                      {row.user.stats?.currentStreak || 0}d streak •{' '}
                      {row.user.stats?.badgesCount || 0} badges
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-display font-bold text-base text-slate-900">
                    {row.value}{' '}
                    <span className="text-xs font-semibold text-slate-500">
                      {currentTabMeta.unit}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400 flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5" />
        Only public student profiles (name, department, fitness level, and stats) are shown.
        Private details remain protected.
      </p>
    </div>
  );
}

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-display font-extrabold text-xs shrink-0">
        <Trophy className="w-4 h-4" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-display font-extrabold text-xs shrink-0">
        #2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-display font-extrabold text-xs shrink-0">
        #3
      </span>
    );
  }
  return (
    <span className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-display font-bold text-xs shrink-0">
      #{rank}
    </span>
  );
}
