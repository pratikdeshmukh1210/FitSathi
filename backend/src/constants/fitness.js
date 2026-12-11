const ACTIVITY_CATEGORIES = [
  'Walking',
  'Running',
  'Yoga',
  'Cycling',
  'Gym / Weight Training',
  'Push-ups',
  'Team Sports',
  'Stretching',
  'General Exercise',
];

// Approximate MET (Metabolic Equivalent of Task) values used solely for
// clearly-labelled calorie burn estimates.
const ACTIVITY_MET = {
  Walking: 3.5,
  Running: 8.5,
  Yoga: 2.8,
  Cycling: 7.0,
  'Gym / Weight Training': 5.0,
  'Push-ups': 6.0,
  'Team Sports': 7.5,
  Stretching: 2.3,
  'General Exercise': 4.5,
};

const FITNESS_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const FITNESS_GOALS = ['Stay Active', 'Stamina', 'Strength', 'Weight Management'];
const DAILY_TIMES = [10, 20, 30, 60];
const PREFERRED_ACTIVITIES = ['Walking', 'Running', 'Yoga', 'Cycling', 'Sports'];
const WORKOUT_TIMES = ['Morning', 'Afternoon', 'Evening'];
const AVAILABLE_FACILITIES = ['Gym', 'Ground', 'Home', 'No Equipment'];
const CHALLENGE_TYPES = ['Solo', 'Friends', 'Team'];
const GENDERS = ['Prefer not to say', 'Female', 'Male', 'Non-binary', 'Other'];

const BADGE_DEFINITIONS = [
  {
    key: 'first_workout',
    name: 'First Workout',
    description: 'Log your very first self-reported physical activity on FitSaathi Campus.',
    criteriaText: 'Complete 1 activity',
    category: 'milestone',
    icon: 'Sparkles',
    color: 'emerald',
    points: 30,
  },
  {
    key: 'seven_day_streak',
    name: '7-Day Streak',
    description: 'Stay active for 7 consecutive days — consistency beats intensity.',
    criteriaText: 'Reach a 7-day activity streak',
    category: 'streak',
    icon: 'Flame',
    color: 'amber',
    points: 50,
  },
  {
    key: 'thirty_day_consistency',
    name: '30-Day Consistency',
    description: 'Build a lasting campus habit with 30 active days logged.',
    criteriaText: 'Log activities across 30 distinct days',
    category: 'streak',
    icon: 'CalendarCheck',
    color: 'teal',
    points: 100,
  },
  {
    key: 'walking_champion',
    name: 'Walking Champion',
    description: 'Accumulate 150+ minutes of walking across campus or outdoors.',
    criteriaText: 'Log 150+ minutes of Walking',
    category: 'activity',
    icon: 'Footprints',
    color: 'sky',
    points: 45,
  },
  {
    key: 'challenge_winner',
    name: 'Challenge Winner',
    description: 'Reach 100% completion on a campus fitness challenge.',
    criteriaText: 'Complete at least 1 campus challenge',
    category: 'challenge',
    icon: 'Trophy',
    color: 'violet',
    points: 75,
  },
  {
    key: 'team_player',
    name: 'Team Player',
    description: 'Join a campus team and contribute at least 3 logged workouts.',
    criteriaText: 'Join a team and log 3+ activities',
    category: 'community',
    icon: 'Users',
    color: 'indigo',
    points: 50,
  },
  {
    key: 'goal_crusher',
    name: 'Goal Crusher',
    description: 'Complete a personal weekly fitness goal target.',
    criteriaText: 'Complete 1 weekly fitness goal',
    category: 'goal',
    icon: 'Target',
    color: 'emerald',
    points: 40,
  },
  {
    key: 'balanced_mover',
    name: 'Balanced Mover',
    description: 'Explore variety by logging at least 3 different activity categories.',
    criteriaText: 'Log 3+ distinct activity types',
    category: 'variety',
    icon: 'Compass',
    color: 'cyan',
    points: 35,
  },
];

function estimateCalories(activityType, durationMinutes, weightKg) {
  const met = ACTIVITY_MET[activityType] || 4.0;
  const effectiveWeight = weightKg && weightKg > 25 && weightKg < 250 ? weightKg : 65;
  // Standard ACSM estimate: kcal = MET * 3.5 * weightKg / 200 * minutes
  return Math.round(((met * 3.5 * effectiveWeight) / 200) * durationMinutes);
}

module.exports = {
  ACTIVITY_CATEGORIES,
  ACTIVITY_MET,
  FITNESS_LEVELS,
  FITNESS_GOALS,
  DAILY_TIMES,
  PREFERRED_ACTIVITIES,
  WORKOUT_TIMES,
  AVAILABLE_FACILITIES,
  CHALLENGE_TYPES,
  GENDERS,
  BADGE_DEFINITIONS,
  estimateCalories,
};
