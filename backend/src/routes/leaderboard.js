const express = require('express');
const User = require('../models/User');
const Team = require('../models/Team');
const Activity = require('../models/Activity');
const { protect } = require('../middleware/auth');
const { getWeekRange } = require('../utils/dateUtils');

const router = express.Router();

function buildRankedList(users, metricFn, currentUserId) {
  const sorted = [...users]
    .map((u) => ({
      user: u.toPublicJSON(),
      value: metricFn(u),
    }))
    .sort((a, b) => {
      if (b.value !== a.value) return b.value - a.value;
      return (b.user.stats?.fairPoints || 0) - (a.user.stats?.fairPoints || 0);
    });

  let myRank = null;
  const list = sorted.map((entry, idx) => {
    const rank = idx + 1;
    const isCurrentUser = entry.user.id.toString() === currentUserId.toString();
    if (isCurrentUser) {
      myRank = { rank, value: entry.value };
    }
    return {
      rank,
      isCurrentUser,
      ...entry,
    };
  });

  return { list: list.slice(0, 50), myRank, totalParticipants: sorted.length };
}

// GET /api/leaderboard
router.get('/', protect, async (req, res, next) => {
  try {
    const users = await User.find().exec();

    const fairPointsBoard = buildRankedList(
      users,
      (u) => u.stats?.fairPoints || 0,
      req.user._id
    );
    const weeklyMinutesBoard = buildRankedList(
      users,
      (u) => u.stats?.weeklyMinutes || 0,
      req.user._id
    );
    const completedActivitiesBoard = buildRankedList(
      users,
      (u) => u.stats?.totalActivities || 0,
      req.user._id
    );
    const challengePointsBoard = buildRankedList(
      users,
      (u) => u.stats?.challengePoints || 0,
      req.user._id
    );

    // Team rankings
    const teams = await Team.find().lean();
    const { start: weekStart, end: weekEnd } = getWeekRange(new Date());
    const allActivities = await Activity.find({
      date: { $gte: weekStart, $lte: weekEnd },
    }).lean();

    const userWeeklyMap = new Map();
    for (const act of allActivities) {
      const uid = act.user.toString();
      const prev = userWeeklyMap.get(uid) || { minutes: 0, sessions: 0 };
      userWeeklyMap.set(uid, {
        minutes: prev.minutes + act.duration,
        sessions: prev.sessions + 1,
      });
    }

    const userMap = new Map(users.map((u) => [u._id.toString(), u]));

    const teamStats = teams
      .map((team) => {
        const memberIds = team.members.map((m) => m.user.toString());
        let weeklyMinutes = 0;
        let weeklySessions = 0;
        let totalFairPoints = 0;
        let activeMembersCount = 0;

        for (const mid of memberIds) {
          const w = userWeeklyMap.get(mid);
          if (w) {
            weeklyMinutes += w.minutes;
            weeklySessions += w.sessions;
            if (w.sessions > 0) activeMembersCount += 1;
          }
          const u = userMap.get(mid);
          if (u) totalFairPoints += u.stats?.fairPoints || 0;
        }

        // Fair team score blends participation rate + total fair points + weekly minutes
        const participationBonus =
          memberIds.length > 0 ? Math.round((activeMembersCount / memberIds.length) * 100) : 0;
        const teamScore = totalFairPoints + participationBonus;
        const isMyTeam = memberIds.includes(req.user._id.toString());

        return {
          id: team._id,
          name: team.name,
          department: team.department,
          focusActivity: team.focusActivity,
          membersCount: memberIds.length,
          activeMembersCount,
          weeklyMinutes,
          weeklySessions,
          totalFairPoints,
          teamScore,
          isMyTeam,
        };
      })
      .sort((a, b) => b.teamScore - a.teamScore)
      .map((t, idx) => ({ rank: idx + 1, ...t }));

    const myTeamRank = teamStats.find((t) => t.isMyTeam) || null;

    res.json({
      fairPoints: fairPointsBoard,
      weeklyMinutes: weeklyMinutesBoard,
      completedActivities: completedActivitiesBoard,
      challengePoints: challengePointsBoard,
      teams: {
        list: teamStats,
        myTeamRank,
        totalTeams: teamStats.length,
      },
      scoringPhilosophy: {
        title: 'Fair & Inclusive Consistency Scoring',
        rules: [
          '20 points for every distinct active day you log movement',
          '1 point per active minute, capped at 45 min/day to reward daily habit over extreme intensity',
          '10 bonus points per day in your active streak',
          '50 points per completed weekly personal goal',
          'Challenge progress & completion rewards + achievement badge bonuses',
        ],
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
