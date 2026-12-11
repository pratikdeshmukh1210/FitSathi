const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const {
  FITNESS_LEVELS,
  FITNESS_GOALS,
  DAILY_TIMES,
  WORKOUT_TIMES,
  CHALLENGE_TYPES,
  GENDERS,
} = require('../constants/fitness');

const AVATAR_COLORS = ['emerald', 'teal', 'sky', 'indigo', 'violet', 'amber', 'rose'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    college: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    department: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 280,
      default: '',
    },
    avatarColor: {
      type: String,
      enum: AVATAR_COLORS,
      default: () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    // Onboarding & personal fitness fields
    age: {
      type: Number,
      min: [15, 'Age must be at least 15'],
      max: [90, 'Age must be 90 or below'],
    },
    gender: {
      type: String,
      enum: GENDERS,
      default: 'Prefer not to say',
    },
    height: {
      type: Number,
      min: [80, 'Height must be at least 80 cm'],
      max: [250, 'Height must be 250 cm or below'],
      default: null,
    },
    weight: {
      type: Number,
      min: [25, 'Weight must be at least 25 kg'],
      max: [250, 'Weight must be 250 kg or below'],
      default: null,
    },
    fitnessLevel: {
      type: String,
      enum: FITNESS_LEVELS,
      default: 'Beginner',
    },
    fitnessGoal: {
      type: String,
      enum: FITNESS_GOALS,
      default: 'Stay Active',
    },
    dailyAvailableTime: {
      type: Number,
      enum: DAILY_TIMES,
      default: 20,
    },
    preferredActivities: {
      type: [String],
      default: ['Walking'],
    },
    weeklyFrequency: {
      type: Number,
      min: 1,
      max: 7,
      default: 3,
    },
    preferredWorkoutTime: {
      type: String,
      enum: WORKOUT_TIMES,
      default: 'Morning',
    },
    availableFacilities: {
      type: [String],
      default: ['No Equipment'],
    },
    preferredChallengeType: {
      type: String,
      enum: CHALLENGE_TYPES,
      default: 'Solo',
    },
    notificationPreferences: {
      dailyReminder: { type: Boolean, default: true },
      challengeUpdates: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: true },
      badgeAlerts: { type: Boolean, default: true },
    },
    accessibilityNeeds: {
      notes: { type: String, trim: true, maxlength: 300, default: '' },
      lowImpactPreferred: { type: Boolean, default: false },
      reducedMotion: { type: Boolean, default: false },
      highContrastFocus: { type: Boolean, default: false },
    },
    // Recomputed stats from actual database records for leaderboards
    stats: {
      totalMinutes: { type: Number, default: 0 },
      totalActivities: { type: Number, default: 0 },
      weeklyMinutes: { type: Number, default: 0 },
      weeklyActivities: { type: Number, default: 0 },
      currentStreak: { type: Number, default: 0 },
      longestStreak: { type: Number, default: 0 },
      fairPoints: { type: Number, default: 0 },
      challengePoints: { type: Number, default: 0 },
      badgesCount: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Public profile strictly protects private details (email, age, height, weight, accessibility, notification settings)
userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id,
    name: this.name,
    college: this.college,
    department: this.department,
    avatarColor: this.avatarColor,
    fitnessLevel: this.fitnessLevel,
    fitnessGoal: this.fitnessGoal,
    stats: this.stats,
  };
};

userSchema.methods.toSelfJSON = function toSelfJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    college: this.college,
    department: this.department,
    bio: this.bio,
    avatarColor: this.avatarColor,
    onboardingCompleted: this.onboardingCompleted,
    age: this.age ?? null,
    gender: this.gender,
    height: this.height ?? null,
    weight: this.weight ?? null,
    fitnessLevel: this.fitnessLevel,
    fitnessGoal: this.fitnessGoal,
    dailyAvailableTime: this.dailyAvailableTime,
    preferredActivities: this.preferredActivities,
    weeklyFrequency: this.weeklyFrequency,
    preferredWorkoutTime: this.preferredWorkoutTime,
    availableFacilities: this.availableFacilities,
    preferredChallengeType: this.preferredChallengeType,
    notificationPreferences: this.notificationPreferences,
    accessibilityNeeds: this.accessibilityNeeds,
    stats: this.stats,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
