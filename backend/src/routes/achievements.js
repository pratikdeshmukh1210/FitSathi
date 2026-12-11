const express = require('express');
const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const Challenge = require('../models/Challenge');
const Team = require('../models/Team');
const UserBadge = require('../models/UserBadge');
const { protect } = require('../middleware/auth');
const { BADGE_DEFINITIONS } = require('../constants/fitness');
const { computeStreaks } = require('../utils/dateUtils');
const { syncUserEcosystem } = require('../services/statsService');

const router = express.Router();

// GET /api/achievements
router.get('/', protect, async (req, res, next) => {
  try {
    await syncUserEcosystem(req.user._id);

    const [activities, goals, joinedChallenges, teams, userBadges] = await Promise.all([
      Activity.find({ user: req.user._id }).lean(),
      Goal.find({ user: req.user._id }).lean(),
      Challenge.find({ 'participants.user': req.user._id }).lean(),
      Team.find({ 'members.user': req.user._id }).lean(),
      UserBadge.find({ user: req.user._id }).lean(),
    ]);

    const { currentStreak, longestStreak, activeDaysCount } = computeStreaks(activities);
    const walkingMinutes = activities
      .filter((a) => a.activityType === 'Walking')
      .reduce((s, a) => s + a.duration, 0);
    const completedChallengesCount = joinedChallenges.filter((ch) =>
      ch.participants.some(
        (p) => p.user.toString() === req.user._id.toString() && p.completed
      )
    ).length;
    const completedGoalsCount = goals.filter((g) => g.status === 'completed').length;
    const distinctTypesCount = new Set(activities.map((a) => a.activityType)).size;

    const earnedMap = new Map(userBadges.map((b) => [b.badgeKey, b]));

    function getBadgeProgress(key) {
      switch (key) {
        case 'first_workout':
          return {
            pct: Math.min(100, activities.length >= 1 ? 100 : 0),
            text: `${Math.min(1, activities.length)} / 1 activity`,
          };
        case 'seven_day_streak':
          return {
            pct: Math.min(100, Math.round((longestStreak / 7) * 100)),
            text: `${Math.min(7, longestStreak)} / 7 streak days`,
          };
        case 'thirty_day_consistency':
          return {
            pct: Math.min(100, Math.round((activeDaysCount / 30) * 100)),
            text: `${Math.min(30, activeDaysCount)} / 30 active days`,
          };
        case 'walking_champion':
          return {
            pct: Math.min(100, Math.round((walkingMinutes / 150) * 100)),
            text: `${Math.min(150, walkingMinutes)} / 150 walking mins`,
          };
        case 'challenge_winner':
          return {
            pct: completedChallengesCount >= 1 ? 100 : 0,
            text: `${Math.min(1, completedChallengesCount)} / 1 completed challenge`,
          };
        case 'team_player': {
          const teamStep = teams.length >= 1 ? 1 : 0;
          const actStep = Math.min(3, activities.length);
          return {
            pct: Math.min(100, Math.round(((teamStep + actStep) / 4) * 100)),
            text: `${teams.length > 0 ? 'In team' : 'Join a team'} • ${actStep}/3 activities`,
          };
        }
        case 'goal_crusher':
          return {
            pct: completedGoalsCount >= 1 ? 100 : 0,
            text: `${Math.min(1, completedGoalsCount)} / 1 completed goal`,
          };
        case 'balanced_mover':
          return {
            pct: Math.min(100, Math.round((distinctTypesCount / 3) * 100)),
            text: `${Math.min(3, distinctTypesCount)} / 3 activity types`,
          };
        default:
          return { pct: 0, text: '' };
      }
    }

    const badges = BADGE_DEFINITIONS.map((def) => {
      const earned = earnedMap.get(def.key);
      const progress = getBadgeProgress(def.key);
      return {
        ...def,
        earned: Boolean(earned),
        earnedAt: earned ? earned.earnedAt : null,
        context: earned ? earned.context : '',
        progressPct: earned ? 100 : progress.pct,
        progressText: earned ? 'Unlocked!' : progress.text,
      };
    });

    res.json({
      badges,
      streaks: {
        currentStreak,
        longestStreak,
        activeDaysCount,
        earnedCount: userBadges.length,
        totalBadgesCount: BADGE_DEFINITIONS.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
