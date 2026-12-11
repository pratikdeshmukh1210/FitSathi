const mongoose = require('mongoose');
const { ACTIVITY_CATEGORIES } = require('../constants/fitness');

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    progress: {
      type: Number,
      default: 0,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Challenge title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Challenge description is required'],
      trim: true,
      maxlength: 600,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    activityType: {
      type: String,
      enum: ['All Activities', ...ACTIVITY_CATEGORIES],
      required: [true, 'Activity type is required'],
    },
    targetValue: {
      type: Number,
      required: [true, 'Target value is required'],
      min: [1, 'Target must be at least 1'],
    },
    targetUnit: {
      type: String,
      enum: ['minutes', 'sessions', 'km'],
      default: 'minutes',
    },
    challengeMode: {
      type: String,
      enum: ['Solo', 'Friends', 'Team', 'Campus'],
      default: 'Campus',
    },
    difficulty: {
      type: String,
      enum: ['All Levels', 'Beginner', 'Intermediate', 'Advanced'],
      default: 'All Levels',
    },
    pointsReward: {
      type: Number,
      default: 100,
      min: 10,
      max: 500,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isOfficial: {
      type: Boolean,
      default: false,
    },
    participants: [participantSchema],
  },
  { timestamps: true }
);

challengeSchema.index({ startDate: 1, endDate: 1 });
challengeSchema.index({ 'participants.user': 1 });

module.exports = mongoose.model('Challenge', challengeSchema);
