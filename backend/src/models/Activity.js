const mongoose = require('mongoose');
const { ACTIVITY_CATEGORIES } = require('../constants/fitness');

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    activityType: {
      type: String,
      enum: ACTIVITY_CATEGORIES,
      required: [true, 'Activity type is required'],
    },
    duration: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [600, 'Duration cannot exceed 600 minutes'],
    },
    date: {
      type: Date,
      required: [true, 'Activity date is required'],
      index: true,
    },
    distance: {
      type: Number,
      min: [0, 'Distance cannot be negative'],
      max: [500, 'Distance cannot exceed 500 km'],
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    // Clearly flagged as a MET-based estimate, not wearable-measured
    estimatedCalories: {
      type: Number,
      default: 0,
    },
    // Explicitly mark manually entered activities as self-reported
    isSelfReported: {
      type: Boolean,
      default: true,
      immutable: true,
    },
    source: {
      type: String,
      enum: ['self-reported'],
      default: 'self-reported',
      immutable: true,
    },
  },
  { timestamps: true }
);

activitySchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Activity', activitySchema);
