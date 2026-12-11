const express = require('express');
const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const { protect } = require('../middleware/auth');
const { toDayKey, getWeekRange, computeStreaks } = require('../utils/dateUtils');
const { calculateGoalProgress } = require('../services/statsService');

const router = express.Router();

// GET /api/analytics
router.get('/', protect, async (req, res, next) => {
  try {
    const [activities, goals] = await Promise.all([
      Activity.find({ user: req.user._id }).sort({ date: -1 }).lean(),
      Goal.find({ user: req.user._id }).sort({ weekStartDate: -1 }).lean(),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Daily activity chart (last 14 days)
    const dailyChart = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = toDayKey(d);
      const dayActs = activities.filter((a) => toDayKey(a.date) === key);
      dailyChart.push({
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        dateKey: key,
        minutes: dayActs.reduce((s, a) => s + a.duration, 0),
        sessions: dayActs.length,
        estimatedCalories: dayActs.reduce((s, a) => s + (a.estimatedCalories || 0), 0),
      });
    }

    // 2. Weekly activity chart (last 8 weeks)
    const weeklyChart = [];
    const currentWeek = getWeekRange(today);
    for (let w = 7; w >= 0; w--) {
      const wStart = new Date(currentWeek.start);
      wStart.setDate(currentWeek.start.getDate() - w * 7);
      const wEnd = new Date(wStart);
      wEnd.setDate(wStart.getDate() + 6);
      wEnd.setHours(23, 59, 59, 999);

      const weekActs = activities.filter((a) => {
        const t = new Date(a.date).getTime();
        return t >= wStart.getTime() && t <= wEnd.getTime();
      });

      weeklyChart.push({
        label: wStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        minutes: weekActs.reduce((s, a) => s + a.duration, 0),
        sessions: weekActs.length,
      });
    }

    // 3. Monthly activity chart (last 6 months)
    const monthlyChart = [];
    for (let m = 5; m >= 0; m--) {
      const ref = new Date(today.getFullYear(), today.getMonth() - m, 1);
      const mStart = new Date(ref.getFullYear(), ref.getMonth(), 1, 0, 0, 0, 0);
      const mEnd = new Date(ref.getFullYear(), ref.getMonth() + 1, 0, 23, 59, 59, 999);

      const monthActs = activities.filter((a) => {
        const t = new Date(a.date).getTime();
        return t >= mStart.getTime() && t <= mEnd.getTime();
      });

      monthlyChart.push({
        label: ref.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        minutes: monthActs.reduce((s, a) => s + a.duration, 0),
        sessions: monthActs.length,
      });
    }

    // 4. Activity distribution by category
    const totalMinutes = activities.reduce((s, a) => s + a.duration, 0);
    const categoryMap = new Map();
    for (const act of activities) {
      const prev = categoryMap.get(act.activityType) || { minutes: 0, sessions: 0 };
      categoryMap.set(act.activityType, {
        minutes: prev.minutes + act.duration,
        sessions: prev.sessions + 1,
      });
    }

    const activityDistribution = Array.from(categoryMap.entries())
      .map(([name, val]) => ({
        name,
        minutes: val.minutes,
        sessions: val.sessions,
        percentage: totalMinutes > 0 ? Math.round((val.minutes / totalMinutes) * 100) : 0,
      }))
      .sort((a, b) => b.minutes - a.minutes);

    // 5. Goal completion metrics
    const enrichedGoals = goals.map((g) => ({
      _id: g._id,
      title: g.title,
      preferredActivity: g.preferredActivity,
      targetDuration: g.targetDuration,
      targetSessions: g.targetSessions,
      weekStartDate: g.weekStartDate,
      progress: calculateGoalProgress(g, activities),
    }));

    const completedGoalsCount = enrichedGoals.filter((g) => g.progress.isCompleted).length;
    const averageGoalCompletionPct =
      enrichedGoals.length > 0
        ? Math.round(
            enrichedGoals.reduce((s, g) => s + g.progress.overallPct, 0) / enrichedGoals.length
          )
        : 0;

    // 6. Streak history (last 30 days calendar)
    const streaks = computeStreaks(activities);
    const streakCalendar = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = toDayKey(d);
      const dayActs = activities.filter((a) => toDayKey(a.date) === key);
      streakCalendar.push({
        dateKey: key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        active: dayActs.length > 0,
        minutes: dayActs.reduce((s, a) => s + a.duration, 0),
        sessions: dayActs.length,
      });
    }

    res.json({
      overview: {
        totalMinutes,
        totalSessions: activities.length,
        avgDurationPerSession:
          activities.length > 0 ? Math.round(totalMinutes / activities.length) : 0,
        totalEstimatedCalories: activities.reduce((s, a) => s + (a.estimatedCalories || 0), 0),
      },
      dailyChart,
      weeklyChart,
      monthlyChart,
      activityDistribution,
      goalCompletion: {
        totalGoals: enrichedGoals.length,
        completedGoals: completedGoalsCount,
        pendingGoals: enrichedGoals.length - completedGoalsCount,
        averageCompletionPct: averageGoalCompletionPct,
        goals: enrichedGoals,
      },
      streakHistory: {
        currentStreak: streaks.currentStreak,
        longestStreak: streaks.longestStreak,
        activeDaysCount: streaks.activeDaysCount,
        calendar: streakCalendar,
      },
      workoutHistory: activities.slice(0, 25),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
