const mongoose = require('mongoose');
const { ACTIVITY_CATEGORIES } = require('../constants/fitness');

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: 100,
    },
    preferredActivity: {
      type: String,
      enum: ['All Activities', ...ACTIVITY_CATEGORIES],
      default: 'All Activities',
    },
    targetDuration: {
      type: Number,
      required: [true, 'Weekly target duration is required'],
      min: [10, 'Target duration must be at least 10 minutes'],
      max: [3000, 'Target duration cannot exceed 3000 minutes'],
    },
    targetSessions: {
      type: Number,
      required: [true, 'Weekly target sessions is required'],
      min: [1, 'Target sessions must be at least 1'],
      max: [21, 'Target sessions cannot exceed 21 per week'],
    },
    weekStartDate: {
      type: Date,
      required: true,
    },
    weekEndDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

goalSchema.index({ user: 1, weekStartDate: -1 });

module.exports = mongoose.model('Goal', goalSchema);
