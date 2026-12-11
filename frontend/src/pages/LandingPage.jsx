import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Flame,
  Trophy,
  Users,
  BarChart3,
  Target,
  ShieldCheck,
  HeartHandshake,
  Clock,
  Footprints,
  Award,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const FALLBACK_CHALLENGES = [
  {
    _id: 'preview-1',
    title: '7-Day Walking Challenge',
    description: 'Accumulate 140 minutes of walking around campus over 7 days.',
    activityType: 'Walking',
    targetValue: 140,
    targetUnit: 'minutes',
    challengeMode: 'Campus',
    difficulty: 'Beginner',
  },
  {
    _id: 'preview-2',
    title: '30-Day Fitness Challenge',
    description: 'Log 20 active movement sessions of any style in 30 days.',
    activityType: 'All Activities',
    targetValue: 20,
    targetUnit: 'sessions',
    challengeMode: 'Campus',
    difficulty: 'All Levels',
  },
  {
    _id: 'preview-3',
    title: 'Daily 20-Minute Workout',
    description: 'Build a daily micro-habit: 200 active minutes across 10 days.',
    activityType: 'All Activities',
    targetValue: 200,
    targetUnit: 'minutes',
    challengeMode: 'Solo',
    difficulty: 'Beginner',
  },
  {
    _id: 'preview-4',
    title: 'Weekly Running Challenge',
    description: 'Complete 15 km of running across the campus track or roads.',
    activityType: 'Running',
    targetValue: 15,
    targetUnit: 'km',
    challengeMode: 'Friends',
    difficulty: 'Intermediate',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [challenges, setChallenges] = useState(FALLBACK_CHALLENGES);

  useEffect(() => {
    api
      .get('/challenges')
      .then((res) => {
        if (res.data?.challenges?.length) {
          setChallenges(res.data.challenges.slice(0, 4));
        }
      })
      .catch(() => {
        // Keep clean fallback preview if backend isn't connected yet
      });
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="focus:outline-none">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-emerald-600 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-emerald-600 transition-colors">
              Features
            </a>
            <a href="#benefits" className="hover:text-emerald-600 transition-colors">
              Student Benefits
            </a>
            <a href="#challenges-preview" className="hover:text-emerald-600 transition-colors">
              Challenges
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition-all"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-emerald-50/50 via-white to-white">
        <div className="absolute -top-24 right-0 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 -left-24 w-80 h-80 bg-teal-200/25 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>SIH26196 • AICTE Campus Wellness Companion</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Move More.{' '}
                <span className="text-emerald-600">Stay Consistent.</span>{' '}
                Grow Together.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                FitSaathi Campus helps college students build sustainable physical activity habits
                through inclusive personal goals, campus-wide challenges, friendly teams, and
                consistency-first progress analytics — no wearable required.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm sm:text-base shadow-lg shadow-emerald-600/25 transition-all"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#challenges-preview"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-sm sm:text-base shadow-soft transition-all"
                >
                  Explore Challenges
                </a>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Beginner to Advanced
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  No-Equipment Friendly
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Fair Consistency Points
                </span>
              </div>
            </motion.div>

            {/* Fitness Hero Illustration + SaaS UI Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-3xl bg-slate-900 p-6 sm:p-8 shadow-2xl border border-slate-800 overflow-hidden">
                <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-emerald-500/20 blur-2xl" />
                <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-teal-500/15 blur-2xl" />

                {/* Top bar inside illustration */}
                <div className="flex items-center justify-between mb-6 relative">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">
                      Campus Companion Preview
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                    Inclusive Mode
                  </span>
                </div>

                {/* Custom Fitness Vector Graphic + Metrics */}
                <div className="grid grid-cols-12 gap-4 relative">
                  <div className="col-span-12 sm:col-span-7 rounded-2xl bg-slate-800/80 border border-slate-700/80 p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Weekly Rhythm</p>
                        <p className="text-xl font-display font-bold text-white mt-0.5">
                          Consistency First
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                        <Flame className="w-5 h-5 text-emerald-400" />
                      </div>
                    </div>

                    {/* Stylized SVG activity wave & bars */}
                    <svg viewBox="0 0 260 110" className="w-full h-28 mt-3">
                      <defs>
                        <linearGradient id="heroBarGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" />
                          <stop offset="100%" stopColor="#059669" stopOpacity="0.4" />
                        </linearGradient>
                      </defs>
                      {[
                        { x: 12, h: 42, label: 'M' },
                        { x: 48, h: 64, label: 'T' },
                        { x: 84, h: 52, label: 'W' },
                        { x: 120, h: 78, label: 'T' },
                        { x: 156, h: 58, label: 'F' },
                        { x: 192, h: 86, label: 'S' },
                        { x: 228, h: 70, label: 'S' },
                      ].map((bar, i) => (
                        <g key={i}>
                          <rect
                            x={bar.x}
                            y={90 - bar.h}
                            width="22"
                            height={bar.h}
                            rx="7"
                            fill="url(#heroBarGrad)"
                          />
                          <text
                            x={bar.x + 11}
                            y="105"
                            textAnchor="middle"
                            fill="#94A3B8"
                            fontSize="10"
                            fontWeight="600"
                          >
                            {bar.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>

                  <div className="col-span-12 sm:col-span-5 flex flex-col gap-4">
                    <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white shadow-lg">
                      <div className="flex items-center justify-between">
                        <Footprints className="w-5 h-5 text-emerald-100" />
                        <span className="text-[11px] font-semibold bg-white/20 px-2 py-0.5 rounded-full">
                          10–60 min
                        </span>
                      </div>
                      <p className="font-display font-bold text-lg mt-3">Any Movement</p>
                      <p className="text-xs text-emerald-50/90 mt-1">
                        Walking, Yoga, Cycling, Sports & Home Workouts
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-800/80 border border-slate-700/80 p-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center">
                          <Award className="w-5 h-5 text-amber-400" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">Auto Badges</p>
                          <p className="text-[11px] text-slate-400">Streaks & Team Milestones</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              How It Works
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Designed for busy college schedules
            </h2>
            <p className="text-slate-600 mt-3">
              Start in under two minutes with goals tailored to your energy, facilities, and
              accessibility preferences.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Personalize Onboarding',
                desc: 'Share your fitness level, daily available time (10–60 mins), and accessible facilities.',
                icon: HeartHandshake,
              },
              {
                step: '02',
                title: 'Log Daily Movement',
                desc: 'Record walks, yoga, sports, cycling, or quick hostel room workouts with full transparency.',
                icon: Clock,
              },
              {
                step: '03',
                title: 'Join Campus Teams',
                desc: 'Participate in inclusive campus challenges solo, with friends, or alongside your department.',
                icon: Users,
              },
              {
                step: '04',
                title: 'Celebrate Consistency',
                desc: 'Earn automatic milestone badges, build streaks, and visualize progress with clear charts.',
                icon: BarChart3,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft hover:shadow-card transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <span className="font-display text-sm font-extrabold text-slate-300">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Platform Capabilities
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Everything students need to stay active
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Self-Reported Activity Log',
                desc: 'Track 9 activity categories from campus walks to team sports, with clear self-reported labels and MET calorie estimates.',
                icon: Footprints,
              },
              {
                title: 'Dynamic Weekly Goals',
                desc: 'Set realistic weekly duration and session targets that auto-update from every logged workout.',
                icon: Target,
              },
              {
                title: 'Campus Challenges',
                desc: 'Join 7-Day Walking, 30-Day Consistency, or custom hostel challenges with real-time progress leaderboards.',
                icon: Trophy,
              },
              {
                title: 'Teams & Accountability',
                desc: 'Form department, hostel, or friend squads with leader controls, invite codes, and shared progress stats.',
                icon: Users,
              },
              {
                title: 'Fair Consistency Leaderboard',
                desc: 'Scoring rewards showing up regularly and hitting personal goals — not just extreme athletic output.',
                icon: Award,
              },
              {
                title: 'Deep Progress Analytics',
                desc: 'Explore daily, weekly, and monthly Recharts visualizations, activity distribution, and 30-day streak calendars.',
                icon: BarChart3,
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="group rounded-2xl p-6 border border-slate-200 bg-white hover:border-emerald-300 hover:shadow-card transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-slate-900 group-hover:bg-emerald-600 text-white flex items-center justify-center transition-colors mb-4">
                  <feat.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">{feat.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits for Students */}
      <section id="benefits" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Why FitSaathi Campus
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
                Built around student reality, not gym perfection
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Exam weeks, hostel life, and varied fitness starting points shouldn’t stop anyone
                from staying healthy. FitSaathi adapts to your schedule and keeps wellness welcoming.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-all"
              >
                Start Your Campus Journey
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
              {[
                {
                  title: 'Inclusive & Accessible',
                  desc: 'Optional accessibility preferences, low-impact options, and 10-minute micro-sessions for beginners.',
                  icon: ShieldCheck,
                },
                {
                  title: 'Stress Relief & Focus',
                  desc: 'Short daily movement breaks boost mood, sleep quality, and academic concentration.',
                  icon: Sparkles,
                },
                {
                  title: 'Zero Hardware Barrier',
                  desc: 'Works for every student without needing expensive smartwatches or gym memberships.',
                  icon: HeartHandshake,
                },
                {
                  title: 'Positive Peer Culture',
                  desc: 'Supportive team milestones and fair points celebrate effort from every fitness level.',
                  icon: Users,
                },
              ].map((b) => (
                <div
                  key={b.title}
                  className="rounded-2xl bg-slate-800/70 border border-slate-700/80 p-5"
                >
                  <b.icon className="w-6 h-6 text-emerald-400 mb-3" />
                  <h3 className="font-display font-bold text-base text-white">{b.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Community & Challenge Preview */}
      <section id="challenges-preview" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Community & Challenges
              </span>
              <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-2">
                Active campus challenges waiting for you
              </h2>
            </div>
            <Link
              to={isAuthenticated ? '/challenges' : '/register'}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View all challenges
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {challenges.map((ch) => (
              <div
                key={ch._id}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-soft flex flex-col justify-between hover:border-emerald-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                      {ch.activityType}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {ch.challengeMode}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900">{ch.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {ch.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    Goal: {ch.targetValue} {ch.targetUnit}
                  </span>
                  <Link
                    to={isAuthenticated ? `/challenges/${ch._id}` : '/register'}
                    className="font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    Join →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <Logo />
            <p className="text-xs text-slate-500 mt-3 max-w-md">
              FitSaathi Campus — Smart India Hackathon Problem Statement{' '}
              <span className="font-semibold text-slate-700">SIH26196</span> by AICTE. Encouraging
              inclusive, consistent campus wellness.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 font-medium">
            <a href="#how-it-works" className="hover:text-emerald-600">
              How It Works
            </a>
            <a href="#features" className="hover:text-emerald-600">
              Features
            </a>
            <Link to="/login" className="hover:text-emerald-600">
              Login
            </Link>
            <Link to="/register" className="hover:text-emerald-600">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
