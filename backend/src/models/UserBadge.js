const mongoose = require('mongoose');

const userBadgeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    badgeKey: {
      type: String,
      required: true,
    },
    earnedAt: {
      type: Date,
      default: Date.now,
    },
    context: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Prevent duplicate badge awards at the database level
userBadgeSchema.index({ user: 1, badgeKey: 1 }, { unique: true });

module.exports = mongoose.model('UserBadge', userBadgeSchema);
