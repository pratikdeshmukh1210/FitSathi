const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const Challenge = require('../models/Challenge');
const Team = require('../models/Team');
const User = require('../models/User');
const UserBadge = require('../models/UserBadge');
const { BADGE_DEFINITIONS } = require('../constants/fitness');
const { computeStreaks, getWeekRange, toDayKey } = require('../utils/dateUtils');

function calculateGoalProgress(goal, activities) {
  const start = new Date(goal.weekStartDate).getTime();
  const end = new Date(goal.weekEndDate).getTime();

  const matching = activities.filter((act) => {
    const t = new Date(act.date).getTime();
    const inWindow = t >= start && t <= end;
    const typeMatch =
      goal.preferredActivity === 'All Activities' ||
      act.activityType === goal.preferredActivity;
    return inWindow && typeMatch;
  });

  const currentDuration = matching.reduce((sum, a) => sum + a.duration, 0);
  const currentSessions = matching.length;
  const durationPct = Math.min(100, Math.round((currentDuration / goal.targetDuration) * 100));
  const sessionsPct = Math.min(100, Math.round((currentSessions / goal.targetSessions) * 100));
  const overallPct = Math.round((durationPct + sessionsPct) / 2);
  const isCompleted =
    currentDuration >= goal.targetDuration && currentSessions >= goal.targetSessions;

  return {
    currentDuration,
    currentSessions,
    durationPct,
    sessionsPct,
    overallPct,
    isCompleted,
  };
}

function calculateChallengeProgress(challenge, activities) {
  const start = new Date(challenge.startDate).getTime();
  const end = new Date(challenge.endDate).getTime();

  const matching = activities.filter((act) => {
    const t = new Date(act.date).getTime();
    const inWindow = t >= start && t <= end;
    const typeMatch =
      challenge.activityType === 'All Activities' ||
      act.activityType === challenge.activityType;
    return inWindow && typeMatch;
  });

  let progress = 0;
  if (challenge.targetUnit === 'minutes') {
    progress = matching.reduce((sum, a) => sum + a.duration, 0);
  } else if (challenge.targetUnit === 'sessions') {
    progress = matching.length;
  } else if (challenge.targetUnit === 'km') {
    progress = Number(matching.reduce((sum, a) => sum + (a.distance || 0), 0).toFixed(2));
  }

  return {
    progress,
    completed: progress >= challenge.targetValue,
  };
}

async function awardBadgeIfNew(userId, badgeKey, context) {
  try {
    const result = await UserBadge.updateOne(
      { user: userId, badgeKey },
      { $setOnInsert: { user: userId, badgeKey, earnedAt: new Date(), context } },
      { upsert: true }
    );
    return result.upsertedCount > 0;
  } catch (err) {
    if (err.code === 11000) return false;
    throw err;
  }
}

/**
 * Recomputes goals, challenge participant progress, achievement badges,
 * and aggregate user stats from actual MongoDB activity records.
 */
async function syncUserEcosystem(userId) {
  const [activities, goals, joinedChallenges, userTeams] = await Promise.all([
    Activity.find({ user: userId }).sort({ date: -1 }).lean(),
    Goal.find({ user: userId }),
    Challenge.find({ 'participants.user': userId }),
    Team.find({ 'members.user': userId }).lean(),
  ]);

  // 1. Update personal goals
  let completedGoalsCount = 0;
  for (const goal of goals) {
    const calc = calculateGoalProgress(goal, activities);
    const nextStatus = calc.isCompleted ? 'completed' : 'pending';
    if (nextStatus === 'completed') completedGoalsCount += 1;

    if (goal.status !== nextStatus) {
      goal.status = nextStatus;
      goal.completedAt = nextStatus === 'completed' ? new Date() : null;
      await goal.save();
    }
  }

  // 2. Update joined challenges progress
  let completedChallengesCount = 0;
  let challengePoints = 0;
  for (const ch of joinedChallenges) {
    const participant = ch.participants.find((p) => p.user.toString() === userId.toString());
    if (!participant) continue;

    const { progress, completed } = calculateChallengeProgress(ch, activities);
    const changed = participant.progress !== progress || participant.completed !== completed;
    participant.progress = progress;
    if (completed && !participant.completed) {
      participant.completed = true;
      participant.completedAt = new Date();
    } else if (!completed) {
      participant.completed = false;
      participant.completedAt = null;
    }

    if (changed) {
      await ch.save();
    }

    if (participant.completed) {
      completedChallengesCount += 1;
      challengePoints += ch.pointsReward || 100;
    } else if (progress > 0) {
      // Partial participation reward (up to 40% of challenge reward)
      const ratio = Math.min(1, progress / ch.targetValue);
      challengePoints += Math.round((ch.pointsReward || 100) * 0.4 * ratio);
    }
  }

  // 3. Streaks and aggregate activity stats
  const { currentStreak, longestStreak, activeDaysCount } = computeStreaks(activities);
  const { start: weekStart, end: weekEnd } = getWeekRange(new Date());

  let totalMinutes = 0;
  let weeklyMinutes = 0;
  let weeklyActivities = 0;
  let walkingMinutes = 0;
  const distinctTypes = new Set();

  // Fair points calculation: rewards daily consistency & participation, not just raw intensity
  const dailyMinutesMap = new Map();
  for (const act of activities) {
    totalMinutes += act.duration;
    distinctTypes.add(act.activityType);
    if (act.activityType === 'Walking') walkingMinutes += act.duration;

    const t = new Date(act.date).getTime();
    if (t >= weekStart.getTime() && t <= weekEnd.getTime()) {
      weeklyMinutes += act.duration;
      weeklyActivities += 1;
    }

    const dayKey = toDayKey(act.date);
    dailyMinutesMap.set(dayKey, (dailyMinutesMap.get(dayKey) || 0) + act.duration);
  }

  // 4. Evaluate and award achievement badges automatically (no duplicates)
  const newlyEarned = [];
  const checks = [
    {
      key: 'first_workout',
      met: activities.length >= 1,
      context: 'Logged first physical activity',
    },
    {
      key: 'seven_day_streak',
      met: longestStreak >= 7,
      context: `Reached ${longestStreak}-day streak`,
    },
    {
      key: 'thirty_day_consistency',
      met: activeDaysCount >= 30,
      context: `Active on ${activeDaysCount} distinct days`,
    },
    {
      key: 'walking_champion',
      met: walkingMinutes >= 150,
      context: `Walked ${walkingMinutes} total minutes`,
    },
    {
      key: 'challenge_winner',
      met: completedChallengesCount >= 1,
      context: `Completed ${completedChallengesCount} campus challenge(s)`,
    },
    {
      key: 'team_player',
      met: userTeams.length >= 1 && activities.length >= 3,
      context: 'Joined a campus team and logged 3+ activities',
    },
    {
      key: 'goal_crusher',
      met: completedGoalsCount >= 1,
      context: `Completed ${completedGoalsCount} weekly fitness goal(s)`,
    },
    {
      key: 'balanced_mover',
      met: distinctTypes.size >= 3,
      context: `Practiced ${distinctTypes.size} different activity types`,
    },
  ];

  for (const check of checks) {
    if (check.met) {
      const inserted = await awardBadgeIfNew(userId, check.key, check.context);
      if (inserted) {
        const def = BADGE_DEFINITIONS.find((b) => b.key === check.key);
        if (def) newlyEarned.push(def);
      }
    }
  }

  const earnedBadges = await UserBadge.find({ user: userId }).lean();
  const badgePoints = earnedBadges.reduce((sum, ub) => {
    const def = BADGE_DEFINITIONS.find((b) => b.key === ub.badgeKey);
    return sum + (def ? def.points : 30);
  }, 0);

  // Fair consistency scoring formula:
  // - 20 pts per active day (consistency)
  // - +1 pt per minute capped at 45 min/day (prevents overtraining dominance)
  // - +10 pts per current streak day
  // - +50 pts per completed weekly goal
  // - + challengePoints + badgePoints
  let consistencyPoints = 0;
  for (const [, mins] of dailyMinutesMap.entries()) {
    consistencyPoints += 20 + Math.min(45, mins);
  }
  const fairPoints =
    consistencyPoints +
    currentStreak * 10 +
    completedGoalsCount * 50 +
    challengePoints +
    badgePoints;

  const stats = {
    totalMinutes,
    totalActivities: activities.length,
    weeklyMinutes,
    weeklyActivities,
    currentStreak,
    longestStreak,
    fairPoints,
    challengePoints,
    badgesCount: earnedBadges.length,
  };

  await User.findByIdAndUpdate(userId, { $set: { stats } });

  return { stats, newlyEarned };
}

module.exports = {
  calculateGoalProgress,
  calculateChallengeProgress,
  syncUserEcosystem,
};
