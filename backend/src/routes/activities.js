const express = require('express');
const Activity = require('../models/Activity');
const { protect } = require('../middleware/auth');
const { estimateCalories } = require('../constants/fitness');
const { getWeekRange, getMonthRange, getStartOfDay, getEndOfDay } = require('../utils/dateUtils');
const { syncUserEcosystem } = require('../services/statsService');

const router = express.Router();

// GET /api/activities
router.get('/', protect, async (req, res, next) => {
  try {
    const { activityType, startDate, endDate, search } = req.query;
    const filter = { user: req.user._id };

    if (activityType && activityType !== 'All') {
      filter.activityType = activityType;
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = getStartOfDay(new Date(startDate));
      if (endDate) filter.date.$lte = getEndOfDay(new Date(endDate));
    }

    if (search && search.trim()) {
      filter.notes = { $regex: search.trim(), $options: 'i' };
    }

    const [activities, allUserActivities] = await Promise.all([
      Activity.find(filter).sort({ date: -1, createdAt: -1 }).lean(),
      Activity.find({ user: req.user._id }).lean(),
    ]);

    const { start: weekStart, end: weekEnd } = getWeekRange(new Date());
    const { start: monthStart, end: monthEnd } = getMonthRange(new Date());

    let totalDuration = 0;
    let totalEstimatedCalories = 0;
    let weeklyDuration = 0;
    let weeklySessions = 0;
    let monthlyDuration = 0;
    let monthlySessions = 0;

    for (const act of allUserActivities) {
      totalDuration += act.duration;
      totalEstimatedCalories += act.estimatedCalories || 0;
      const t = new Date(act.date).getTime();
      if (t >= weekStart.getTime() && t <= weekEnd.getTime()) {
        weeklyDuration += act.duration;
        weeklySessions += 1;
      }
      if (t >= monthStart.getTime() && t <= monthEnd.getTime()) {
        monthlyDuration += act.duration;
        monthlySessions += 1;
      }
    }

    const filteredDuration = activities.reduce((s, a) => s + a.duration, 0);

    res.json({
      activities,
      summary: {
        totalDuration,
        totalSessions: allUserActivities.length,
        totalEstimatedCalories,
        weeklyDuration,
        weeklySessions,
        monthlyDuration,
        monthlySessions,
        filteredDuration,
        filteredCount: activities.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/activities/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }
    res.json({ activity });
  } catch (err) {
    next(err);
  }
});

// POST /api/activities
router.post('/', protect, async (req, res, next) => {
  try {
    const { activityType, duration, date, distance, notes } = req.body;
    const parsedDuration = Number(duration);

    if (!activityType) {
      return res.status(400).json({ message: 'Please select an activity type.' });
    }
    if (!parsedDuration || parsedDuration < 1 || parsedDuration > 600) {
      return res.status(400).json({ message: 'Duration must be between 1 and 600 minutes.' });
    }

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid date.' });
    }

    const parsedDistance =
      distance !== '' && distance !== null && distance !== undefined ? Number(distance) : null;

    const estimatedCalories = estimateCalories(activityType, parsedDuration, req.user.weight);

    const activity = await Activity.create({
      user: req.user._id,
      activityType,
      duration: parsedDuration,
      date: parsedDate,
      distance: parsedDistance,
      notes: notes ? String(notes).trim() : '',
      estimatedCalories,
      isSelfReported: true,
      source: 'self-reported',
    });

    const { stats, newlyEarned } = await syncUserEcosystem(req.user._id);

    res.status(201).json({
      message: 'Self-reported activity logged successfully!',
      activity,
      stats,
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/activities/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, user: req.user._id });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }

    const { activityType, duration, date, distance, notes } = req.body;

    if (activityType !== undefined) activity.activityType = activityType;
    if (duration !== undefined) {
      const parsedDuration = Number(duration);
      if (!parsedDuration || parsedDuration < 1 || parsedDuration > 600) {
        return res.status(400).json({ message: 'Duration must be between 1 and 600 minutes.' });
      }
      activity.duration = parsedDuration;
    }
    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Invalid date.' });
      }
      activity.date = parsedDate;
    }
    if (distance !== undefined) {
      activity.distance =
        distance !== '' && distance !== null ? Number(distance) : null;
    }
    if (notes !== undefined) {
      activity.notes = String(notes).trim();
    }

    activity.estimatedCalories = estimateCalories(
      activity.activityType,
      activity.duration,
      req.user.weight
    );

    await activity.save();
    const { stats, newlyEarned } = await syncUserEcosystem(req.user._id);

    res.json({
      message: 'Activity updated successfully.',
      activity,
      stats,
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/activities/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const activity = await Activity.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }

    const { stats } = await syncUserEcosystem(req.user._id);
    res.json({
      message: 'Activity deleted successfully.',
      stats,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
