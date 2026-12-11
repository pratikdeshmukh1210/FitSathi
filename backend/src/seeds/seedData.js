require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Challenge = require('../models/Challenge');
const User = require('../models/User');
const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const Team = require('../models/Team');
const { estimateCalories } = require('../constants/fitness');
const { getWeekRange } = require('../utils/dateUtils');
const { syncUserEcosystem } = require('../services/statsService');

function daysFromNow(offsetDays, endOfDay = false) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  if (endOfDay) {
    d.setHours(23, 59, 59, 999);
  } else {
    d.setHours(0, 0, 0, 0);
  }
  return d;
}

const DEFAULT_CHALLENGES = [
  {
    title: '7-Day Walking Challenge',
    description:
      'Build an effortless daily walking habit around campus! Accumulate 140 minutes of walking over 7 days — every step between classes counts.',
    startDate: daysFromNow(-2),
    endDate: daysFromNow(12, true),
    activityType: 'Walking',
    targetValue: 140,
    targetUnit: 'minutes',
    challengeMode: 'Campus',
    difficulty: 'Beginner',
    pointsReward: 100,
    isOfficial: true,
  },
  {
    title: '30-Day Fitness Challenge',
    description:
      'Stay consistent all month long! Log 20 active movement sessions of any kind within 30 days to earn your campus consistency crown.',
    startDate: daysFromNow(-5),
    endDate: daysFromNow(25, true),
    activityType: 'All Activities',
    targetValue: 20,
    targetUnit: 'sessions',
    challengeMode: 'Campus',
    difficulty: 'All Levels',
    pointsReward: 200,
    isOfficial: true,
  },
  {
    title: 'Daily 20-Minute Workout',
    description:
      'Just 20 minutes a day keeps exam stress away. Reach 200 total active minutes across any workout style in 10 days.',
    startDate: daysFromNow(-1),
    endDate: daysFromNow(14, true),
    activityType: 'All Activities',
    targetValue: 200,
    targetUnit: 'minutes',
    challengeMode: 'Solo',
    difficulty: 'Beginner',
    pointsReward: 120,
    isOfficial: true,
  },
  {
    title: 'Weekly Running Challenge',
    description:
      'Hit the campus track or morning roads! Complete 15 km of self-reported running distance this week at your own comfortable pace.',
    startDate: daysFromNow(-2),
    endDate: daysFromNow(7, true),
    activityType: 'Running',
    targetValue: 15,
    targetUnit: 'km',
    challengeMode: 'Friends',
    difficulty: 'Intermediate',
    pointsReward: 150,
    isOfficial: true,
  },
  {
    title: 'Active Campus Challenge',
    description:
      'Our flagship inter-department wellness drive! Log 300 active minutes across sports, yoga, cycling, gym, or walking.',
    startDate: daysFromNow(-3),
    endDate: daysFromNow(20, true),
    activityType: 'All Activities',
    targetValue: 300,
    targetUnit: 'minutes',
    challengeMode: 'Team',
    difficulty: 'All Levels',
    pointsReward: 180,
    isOfficial: true,
  },
];

async function ensureDefaultChallenges() {
  const count = await Challenge.countDocuments();
  if (count === 0) {
    await Challenge.insertMany(DEFAULT_CHALLENGES);
    console.log('Seeded 5 official campus challenges.');
  }
}

async function runFullSeed() {
  await connectDB();
  await ensureDefaultChallenges();

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('Users already exist in database; skipping demo student seed.');
    await mongoose.disconnect();
    return;
  }

  const demoStudents = [
    {
      name: 'Aarav Sharma',
      email: 'aarav@campus.edu',
      password: 'password123',
      college: 'NIT Smart Campus',
      department: 'Computer Science',
      age: 20,
      gender: 'Male',
      height: 175,
      weight: 68,
      fitnessLevel: 'Intermediate',
      fitnessGoal: 'Stamina',
      dailyAvailableTime: 30,
      preferredActivities: ['Running', 'Walking', 'Cycling'],
      weeklyFrequency: 5,
      preferredWorkoutTime: 'Morning',
      availableFacilities: ['Ground', 'No Equipment'],
      preferredChallengeType: 'Team',
      onboardingCompleted: true,
    },
    {
      name: 'Priya Nair',
      email: 'priya@campus.edu',
      password: 'password123',
      college: 'NIT Smart Campus',
      department: 'Electronics',
      age: 19,
      gender: 'Female',
      height: 162,
      weight: 56,
      fitnessLevel: 'Beginner',
      fitnessGoal: 'Stay Active',
      dailyAvailableTime: 20,
      preferredActivities: ['Yoga', 'Walking'],
      weeklyFrequency: 4,
      preferredWorkoutTime: 'Evening',
      availableFacilities: ['Home', 'No Equipment'],
      preferredChallengeType: 'Friends',
      onboardingCompleted: true,
    },
    {
      name: 'Rohan Verma',
      email: 'rohan@campus.edu',
      password: 'password123',
      college: 'NIT Smart Campus',
      department: 'Mechanical',
      age: 21,
      gender: 'Male',
      height: 178,
      weight: 74,
      fitnessLevel: 'Advanced',
      fitnessGoal: 'Strength',
      dailyAvailableTime: 60,
      preferredActivities: ['Sports', 'Running'],
      weeklyFrequency: 5,
      preferredWorkoutTime: 'Evening',
      availableFacilities: ['Gym', 'Ground'],
      preferredChallengeType: 'Team',
      onboardingCompleted: true,
    },
    {
      name: 'Meera Iyer',
      email: 'meera@campus.edu',
      password: 'password123',
      college: 'NIT Smart Campus',
      department: 'Biotechnology',
      age: 20,
      gender: 'Female',
      height: 165,
      weight: 58,
      fitnessLevel: 'Intermediate',
      fitnessGoal: 'Weight Management',
      dailyAvailableTime: 30,
      preferredActivities: ['Walking', 'Cycling', 'Yoga'],
      weeklyFrequency: 4,
      preferredWorkoutTime: 'Morning',
      availableFacilities: ['Ground', 'Home'],
      preferredChallengeType: 'Solo',
      onboardingCompleted: true,
    },
  ];

  const createdUsers = [];
  for (const s of demoStudents) {
    const user = await User.create(s);
    createdUsers.push(user);
  }

  const challenges = await Challenge.find();
  const { start: weekStart, end: weekEnd } = getWeekRange(new Date());

  // Seed realistic self-reported activities over past 8 days
  const sampleActivityTemplates = [
    { type: 'Walking', duration: 30, distance: 2.5, notes: 'Morning campus walk' },
    { type: 'Yoga', duration: 25, distance: null, notes: 'Hostel room mobility flow' },
    { type: 'Running', duration: 35, distance: 4.8, notes: 'Athletics track laps' },
    { type: 'Cycling', duration: 40, distance: 10.2, notes: 'Campus perimeter ride' },
    { type: 'Team Sports', duration: 45, distance: null, notes: 'Evening badminton with friends' },
    { type: 'Gym / Weight Training', duration: 40, distance: null, notes: 'Full body strength session' },
    { type: 'Stretching', duration: 15, distance: null, notes: 'Post-study desk stretch' },
  ];

  for (let uIdx = 0; uIdx < createdUsers.length; uIdx++) {
    const u = createdUsers[uIdx];
    const numDays = uIdx === 0 ? 7 : uIdx === 1 ? 5 : uIdx === 2 ? 6 : 4;
    for (let d = 0; d < numDays; d++) {
      const tpl = sampleActivityTemplates[(uIdx + d) % sampleActivityTemplates.length];
      await Activity.create({
        user: u._id,
        activityType: tpl.type,
        duration: tpl.duration,
        date: daysFromNow(-d),
        distance: tpl.distance,
        notes: tpl.notes,
        estimatedCalories: estimateCalories(tpl.type, tpl.duration, u.weight),
        isSelfReported: true,
        source: 'self-reported',
      });
    }

    await Goal.create({
      user: u._id,
      title: 'Consistent Campus Week',
      preferredActivity: 'All Activities',
      targetDuration: 150,
      targetSessions: 4,
      weekStartDate: weekStart,
      weekEndDate: weekEnd,
    });

    // Join first 2-3 challenges
    for (const ch of challenges.slice(0, 3)) {
      ch.participants.push({ user: u._id, joinedAt: daysFromNow(-2) });
    }
  }

  for (const ch of challenges.slice(0, 3)) {
    await ch.save();
  }

  // Seed 2 campus teams
  await Team.create({
    name: 'Emerald Striders',
    description: 'Morning walkers & runners keeping consistency alive across hostels.',
    department: 'Computer Science',
    focusActivity: 'Walking',
    inviteCode: 'STRIDE',
    isPublic: true,
    weeklyTargetMinutes: 500,
    leader: createdUsers[0]._id,
    members: [
      { user: createdUsers[0]._id, role: 'leader' },
      { user: createdUsers[1]._id, role: 'member' },
    ],
  });

  await Team.create({
    name: 'Campus Iron & Flow',
    description: 'Balanced strength, sports, and yoga club for all fitness levels.',
    department: 'Mechanical',
    focusActivity: 'All Activities',
    inviteCode: 'FLOW26',
    isPublic: true,
    weeklyTargetMinutes: 600,
    leader: createdUsers[2]._id,
    members: [
      { user: createdUsers[2]._id, role: 'leader' },
      { user: createdUsers[3]._id, role: 'member' },
    ],
  });

  for (const u of createdUsers) {
    await syncUserEcosystem(u._id);
  }

  console.log('Demo campus students, teams, activities, goals, and badges seeded.');
  await mongoose.disconnect();
}

if (require.main === module) {
  runFullSeed().catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
}

module.exports = { ensureDefaultChallenges };
