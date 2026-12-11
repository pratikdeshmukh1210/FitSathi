const express = require('express');
const Goal = require('../models/Goal');
const Activity = require('../models/Activity');
const { protect } = require('../middleware/auth');
const { getWeekRange } = require('../utils/dateUtils');
const { calculateGoalProgress, syncUserEcosystem } = require('../services/statsService');

const router = express.Router();

// GET /api/goals
router.get('/', protect, async (req, res, next) => {
  try {
    const [goals, activities] = await Promise.all([
      Goal.find({ user: req.user._id }).sort({ weekStartDate: -1, createdAt: -1 }).lean(),
      Activity.find({ user: req.user._id }).lean(),
    ]);

    const enriched = goals.map((goal) => {
      const progress = calculateGoalProgress(goal, activities);
      return {
        ...goal,
        status: progress.isCompleted ? 'completed' : 'pending',
        progress,
      };
    });

    res.json({ goals: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/goals
router.post('/', protect, async (req, res, next) => {
  try {
    const { title, preferredActivity, targetDuration, targetSessions, weekStartDate } = req.body;
    const { start, end } = getWeekRange(weekStartDate ? new Date(weekStartDate) : new Date());

    const parsedDuration = Number(targetDuration);
    const parsedSessions = Number(targetSessions);

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Goal title is required.' });
    }
    if (!parsedDuration || parsedDuration < 10) {
      return res.status(400).json({ message: 'Target duration must be at least 10 minutes.' });
    }
    if (!parsedSessions || parsedSessions < 1) {
      return res.status(400).json({ message: 'Target sessions must be at least 1.' });
    }

    const goal = await Goal.create({
      user: req.user._id,
      title: title.trim(),
      preferredActivity: preferredActivity || 'All Activities',
      targetDuration: parsedDuration,
      targetSessions: parsedSessions,
      weekStartDate: start,
      weekEndDate: end,
    });

    const { newlyEarned } = await syncUserEcosystem(req.user._id);
    const [updatedGoal, activities] = await Promise.all([
      Goal.findById(goal._id).lean(),
      Activity.find({ user: req.user._id }).lean(),
    ]);

    res.status(201).json({
      message: 'Weekly fitness goal created!',
      goal: {
        ...updatedGoal,
        progress: calculateGoalProgress(updatedGoal, activities),
      },
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/goals/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found.' });
    }

    const { title, preferredActivity, targetDuration, targetSessions } = req.body;
    if (title !== undefined) goal.title = String(title).trim();
    if (preferredActivity !== undefined) goal.preferredActivity = preferredActivity;
    if (targetDuration !== undefined) goal.targetDuration = Number(targetDuration);
    if (targetSessions !== undefined) goal.targetSessions = Number(targetSessions);

    await goal.save();
    const { newlyEarned } = await syncUserEcosystem(req.user._id);
    const [updatedGoal, activities] = await Promise.all([
      Goal.findById(goal._id).lean(),
      Activity.find({ user: req.user._id }).lean(),
    ]);

    res.json({
      message: 'Goal updated successfully.',
      goal: {
        ...updatedGoal,
        progress: calculateGoalProgress(updatedGoal, activities),
      },
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/goals/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Goal not found.' });
    }
    await syncUserEcosystem(req.user._id);
    res.json({ message: 'Goal removed successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
