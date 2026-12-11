const express = require('express');
const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const Challenge = require('../models/Challenge');
const UserBadge = require('../models/UserBadge');
const { protect } = require('../middleware/auth');
const { BADGE_DEFINITIONS } = require('../constants/fitness');
const { getWeekRange, toDayKey } = require('../utils/dateUtils');
const { calculateGoalProgress, syncUserEcosystem } = require('../services/statsService');

const router = express.Router();

// GET /api/dashboard
router.get('/', protect, async (req, res, next) => {
  try {
    // Ensure stats/badges/goals/challenges are fresh
    const { stats } = await syncUserEcosystem(req.user._id);

    const [activities, goals, challenges, userBadges] = await Promise.all([
      Activity.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 }).lean(),
      Goal.find({ user: req.user._id }).sort({ weekStartDate: -1 }).lean(),
      Challenge.find({ endDate: { $gte: new Date() } }).sort({ startDate: 1 }).lean(),
      UserBadge.find({ user: req.user._id }).sort({ earnedAt: -1 }).lean(),
    ]);

    const { start: weekStart, end: weekEnd } = getWeekRange(new Date());

    // Estimated calories burned (MET-based estimate)
    let estimatedCaloriesTotal = 0;
    let estimatedCaloriesWeek = 0;
    for (const act of activities) {
      estimatedCaloriesTotal += act.estimatedCalories || 0;
      const t = new Date(act.date).getTime();
      if (t >= weekStart.getTime() && t <= weekEnd.getTime()) {
        estimatedCaloriesWeek += act.estimatedCalories || 0;
      }
    }

    // Build 7-day Monday..Sunday weekly activity chart from actual DB records
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyChart = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const key = toDayKey(d);
      const dayActs = activities.filter((a) => toDayKey(a.date) === key);
      weeklyChart.push({
        day: dayNames[i],
        dateKey: key,
        minutes: dayActs.reduce((s, a) => s + a.duration, 0),
        sessions: dayActs.length,
        estimatedCalories: dayActs.reduce((s, a) => s + (a.estimatedCalories || 0), 0),
      });
    }

    // Weekly goal progress (current week goals or fallback to user's weekly target from onboarding)
    const enrichedGoals = goals.map((g) => ({
      ...g,
      progress: calculateGoalProgress(g, activities),
    }));
    const currentWeekGoals = enrichedGoals.filter(
      (g) => new Date(g.weekEndDate).getTime() >= weekStart.getTime()
    );

    let weeklyGoalPct = 0;
    let weeklyGoalTargetMinutes = req.user.dailyAvailableTime * (req.user.weeklyFrequency || 3);
    if (currentWeekGoals.length > 0) {
      weeklyGoalPct = Math.round(
        currentWeekGoals.reduce((s, g) => s + g.progress.overallPct, 0) / currentWeekGoals.length
      );
      weeklyGoalTargetMinutes = currentWeekGoals.reduce((s, g) => s + g.targetDuration, 0);
    } else if (weeklyGoalTargetMinutes > 0) {
      weeklyGoalPct = Math.min(100, Math.round((stats.weeklyMinutes / weeklyGoalTargetMinutes) * 100));
    }

    // Upcoming / active challenges preview
    const upcomingChallenges = challenges.slice(0, 4).map((ch) => {
      const p = ch.participants.find((item) => item.user.toString() === req.user._id.toString());
      const progress = p ? p.progress : 0;
      return {
        _id: ch._id,
        title: ch.title,
        activityType: ch.activityType,
        targetValue: ch.targetValue,
        targetUnit: ch.targetUnit,
        endDate: ch.endDate,
        participantsCount: ch.participants.length,
        isJoined: Boolean(p),
        myProgress: progress,
        myProgressPct: Math.min(100, Math.round((progress / ch.targetValue) * 100)),
        myCompleted: p ? p.completed : false,
      };
    });

    // Earned badges merged with definitions
    const earnedBadges = userBadges
      .map((ub) => {
        const def = BADGE_DEFINITIONS.find((b) => b.key === ub.badgeKey);
        return def
          ? {
              ...def,
              earnedAt: ub.earnedAt,
              context: ub.context,
            }
          : null;
      })
      .filter(Boolean);

    res.json({
      summary: {
        totalMinutes: stats.totalMinutes,
        activitiesCompleted: stats.totalActivities,
        weeklyMinutes: stats.weeklyMinutes,
        weeklyActivities: stats.weeklyActivities,
        currentStreak: stats.currentStreak,
        longestStreak: stats.longestStreak,
        fairPoints: stats.fairPoints,
        estimatedCaloriesTotal,
        estimatedCaloriesWeek,
        caloriesEstimateNote:
          'Estimated using standard MET values and duration. Individual energy expenditure varies.',
        weeklyGoalPct,
        weeklyGoalTargetMinutes,
        hasExplicitGoals: currentWeekGoals.length > 0,
      },
      recentActivities: activities.slice(0, 5),
      weeklyChart,
      activeGoals: currentWeekGoals.slice(0, 3),
      upcomingChallenges,
      earnedBadges,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
