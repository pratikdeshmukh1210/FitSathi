const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// GET /api/profile
router.get('/', protect, async (req, res) => {
  res.json({ user: req.user.toSelfJSON() });
});

// PUT /api/profile/onboarding
router.put('/onboarding', protect, async (req, res, next) => {
  try {
    const {
      name,
      age,
      gender,
      height,
      weight,
      fitnessLevel,
      fitnessGoal,
      dailyAvailableTime,
      preferredActivities,
      weeklyFrequency,
      preferredWorkoutTime,
      availableFacilities,
      preferredChallengeType,
      notificationPreferences,
      accessibilityNeeds,
      college,
      department,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required.' });
    }
    const parsedAge = Number(age);
    if (!parsedAge || parsedAge < 15 || parsedAge > 90) {
      return res.status(400).json({ message: 'Please provide a valid age between 15 and 90.' });
    }

    const update = {
      name: name.trim(),
      age: parsedAge,
      gender: gender || 'Prefer not to say',
      height: height !== '' && height !== null && height !== undefined ? Number(height) : null,
      weight: weight !== '' && weight !== null && weight !== undefined ? Number(weight) : null,
      fitnessLevel: fitnessLevel || 'Beginner',
      fitnessGoal: fitnessGoal || 'Stay Active',
      dailyAvailableTime: Number(dailyAvailableTime) || 20,
      preferredActivities:
        Array.isArray(preferredActivities) && preferredActivities.length > 0
          ? preferredActivities
          : ['Walking'],
      weeklyFrequency: Number(weeklyFrequency) || 3,
      preferredWorkoutTime: preferredWorkoutTime || 'Morning',
      availableFacilities:
        Array.isArray(availableFacilities) && availableFacilities.length > 0
          ? availableFacilities
          : ['No Equipment'],
      preferredChallengeType: preferredChallengeType || 'Solo',
      notificationPreferences: {
        dailyReminder: notificationPreferences?.dailyReminder ?? true,
        challengeUpdates: notificationPreferences?.challengeUpdates ?? true,
        weeklySummary: notificationPreferences?.weeklySummary ?? true,
        badgeAlerts: notificationPreferences?.badgeAlerts ?? true,
      },
      accessibilityNeeds: {
        notes: accessibilityNeeds?.notes ? String(accessibilityNeeds.notes).trim() : '',
        lowImpactPreferred: Boolean(accessibilityNeeds?.lowImpactPreferred),
        reducedMotion: Boolean(accessibilityNeeds?.reducedMotion),
        highContrastFocus: Boolean(accessibilityNeeds?.highContrastFocus),
      },
      onboardingCompleted: true,
    };

    if (college !== undefined) update.college = String(college).trim();
    if (department !== undefined) update.department = String(department).trim();

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: update },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Onboarding preferences saved successfully!',
      user: updated.toSelfJSON(),
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/profile
router.put('/', protect, async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'college',
      'department',
      'bio',
      'age',
      'gender',
      'height',
      'weight',
      'fitnessLevel',
      'fitnessGoal',
      'dailyAvailableTime',
      'preferredActivities',
      'weeklyFrequency',
      'preferredWorkoutTime',
      'availableFacilities',
      'preferredChallengeType',
      'notificationPreferences',
      'accessibilityNeeds',
    ];

    const update = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        if ((key === 'height' || key === 'weight' || key === 'age') && req.body[key] === '') {
          update[key] = null;
        } else {
          update[key] = req.body[key];
        }
      }
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: update },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile & settings updated successfully.',
      user: updated.toSelfJSON(),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
