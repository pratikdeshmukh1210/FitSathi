const express = require('express');
const jwt = require('jsonwebtoken');
const Challenge = require('../models/Challenge');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { syncUserEcosystem } = require('../services/statsService');

const router = express.Router();

async function getOptionalUserId(req) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_fallback_secret');
    return decoded.id || null;
  } catch {
    return null;
  }
}

function getChallengeStatus(ch) {
  const now = Date.now();
  const start = new Date(ch.startDate).getTime();
  const end = new Date(ch.endDate).getTime();
  if (now < start) return 'upcoming';
  if (now > end) return 'ended';
  return 'active';
}

function formatChallengeSummary(ch, userId) {
  const participant = userId
    ? ch.participants.find((p) => p.user && p.user._id?.toString() === userId.toString() || p.user?.toString() === userId.toString())
    : null;

  const progress = participant ? participant.progress : 0;
  const completed = participant ? participant.completed : false;
  const progressPct = Math.min(100, Math.round((progress / ch.targetValue) * 100));

  return {
    _id: ch._id,
    title: ch.title,
    description: ch.description,
    startDate: ch.startDate,
    endDate: ch.endDate,
    activityType: ch.activityType,
    targetValue: ch.targetValue,
    targetUnit: ch.targetUnit,
    challengeMode: ch.challengeMode,
    difficulty: ch.difficulty,
    pointsReward: ch.pointsReward,
    isOfficial: ch.isOfficial,
    status: getChallengeStatus(ch),
    participantsCount: ch.participants.length,
    completedCount: ch.participants.filter((p) => p.completed).length,
    isJoined: Boolean(participant),
    myProgress: progress,
    myProgressPct: progressPct,
    myCompleted: completed,
    createdAt: ch.createdAt,
  };
}

// GET /api/challenges
router.get('/', async (req, res, next) => {
  try {
    const userId = await getOptionalUserId(req);
    const challenges = await Challenge.find().sort({ isOfficial: -1, startDate: 1 }).lean();

    const formatted = challenges.map((ch) => formatChallengeSummary(ch, userId));
    res.json({ challenges: formatted });
  } catch (err) {
    next(err);
  }
});

// GET /api/challenges/:id
router.get('/:id', async (req, res, next) => {
  try {
    const userId = await getOptionalUserId(req);
    const ch = await Challenge.findById(req.params.id)
      .populate('participants.user', 'name avatarColor fitnessLevel department college')
      .lean();

    if (!ch) {
      return res.status(404).json({ message: 'Challenge not found.' });
    }

    const summary = formatChallengeSummary(ch, userId);

    const leaderboard = ch.participants
      .filter((p) => p.user)
      .map((p) => ({
        user: {
          id: p.user._id,
          name: p.user.name,
          avatarColor: p.user.avatarColor,
          fitnessLevel: p.user.fitnessLevel,
          department: p.user.department,
        },
        progress: p.progress,
        progressPct: Math.min(100, Math.round((p.progress / ch.targetValue) * 100)),
        completed: p.completed,
        completedAt: p.completedAt,
        joinedAt: p.joinedAt,
      }))
      .sort((a, b) => {
        if (b.completed !== a.completed) return b.completed ? 1 : -1;
        return b.progress - a.progress;
      });

    res.json({
      challenge: {
        ...summary,
        leaderboard,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/challenges
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      title,
      description,
      startDate,
      endDate,
      activityType,
      targetValue,
      targetUnit,
      challengeMode,
      difficulty,
      pointsReward,
    } = req.body;

    if (!title || !title.trim() || !description || !description.trim()) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: 'End date must be after start date.' });
    }

    const parsedTarget = Number(targetValue);
    if (!parsedTarget || parsedTarget < 1) {
      return res.status(400).json({ message: 'Target value must be at least 1.' });
    }

    const challenge = await Challenge.create({
      title: title.trim(),
      description: description.trim(),
      startDate: start,
      endDate: end,
      activityType: activityType || 'All Activities',
      targetValue: parsedTarget,
      targetUnit: targetUnit || 'minutes',
      challengeMode: challengeMode || 'Campus',
      difficulty: difficulty || 'All Levels',
      pointsReward: Number(pointsReward) || 100,
      createdBy: req.user._id,
      isOfficial: false,
      participants: [{ user: req.user._id, joinedAt: new Date(), progress: 0, completed: false }],
    });

    await syncUserEcosystem(req.user._id);
    const updated = await Challenge.findById(challenge._id).lean();

    res.status(201).json({
      message: 'Campus challenge created and joined!',
      challenge: formatChallengeSummary(updated, req.user._id),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/challenges/:id/join
router.post('/:id/join', protect, async (req, res, next) => {
  try {
    const ch = await Challenge.findById(req.params.id);
    if (!ch) {
      return res.status(404).json({ message: 'Challenge not found.' });
    }

    const alreadyJoined = ch.participants.some(
      (p) => p.user.toString() === req.user._id.toString()
    );
    if (alreadyJoined) {
      return res.status(400).json({ message: 'You have already joined this challenge.' });
    }

    ch.participants.push({
      user: req.user._id,
      joinedAt: new Date(),
      progress: 0,
      completed: false,
    });
    await ch.save();

    const { newlyEarned } = await syncUserEcosystem(req.user._id);
    const refreshed = await Challenge.findById(ch._id).lean();

    res.json({
      message: `Joined "${ch.title}"! Your matching activities now count toward this challenge.`,
      challenge: formatChallengeSummary(refreshed, req.user._id),
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/challenges/:id/leave
router.post('/:id/leave', protect, async (req, res, next) => {
  try {
    const ch = await Challenge.findById(req.params.id);
    if (!ch) {
      return res.status(404).json({ message: 'Challenge not found.' });
    }

    const beforeLen = ch.participants.length;
    ch.participants = ch.participants.filter(
      (p) => p.user.toString() !== req.user._id.toString()
    );

    if (ch.participants.length === beforeLen) {
      return res.status(400).json({ message: 'You are not a participant in this challenge.' });
    }

    await ch.save();
    await syncUserEcosystem(req.user._id);

    const refreshed = await Challenge.findById(ch._id).lean();
    res.json({
      message: `Left "${ch.title}".`,
      challenge: formatChallengeSummary(refreshed, req.user._id),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
