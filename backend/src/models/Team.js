const mongoose = require('mongoose');
const { ACTIVITY_CATEGORIES } = require('../constants/fitness');

const teamMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['leader', 'member'],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Team name must be at least 3 characters'],
      maxlength: [60, 'Team name cannot exceed 60 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    department: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Open Campus',
    },
    focusActivity: {
      type: String,
      enum: ['All Activities', ...ACTIVITY_CATEGORIES],
      default: 'All Activities',
    },
    inviteCode: {
      type: String,
      unique: true,
      uppercase: true,
      trim: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    weeklyTargetMinutes: {
      type: Number,
      default: 450,
      min: 60,
      max: 20000,
    },
    leader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [teamMemberSchema],
  },
  { timestamps: true }
);

teamSchema.index({ 'members.user': 1 });

module.exports = mongoose.model('Team', teamSchema);
