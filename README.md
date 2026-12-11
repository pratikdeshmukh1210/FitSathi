# FitSaathi Campus (SIH26196 — AICTE)

**Move More. Stay Consistent. Grow Together.**

FitSaathi Campus is a full-stack campus fitness companion built for Smart India Hackathon problem statement **SIH26196 by AICTE**. It encourages college students across all fitness levels to maintain regular physical activity through personalized weekly goals, self-reported activity tracking, campus challenges, team collaboration, fair consistency leaderboards, automatic achievement badges, and progress analytics.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React, Framer Motion
- **Backend:** Node.js, Express.js, MongoDB with Mongoose, JWT Authentication, `bcryptjs` password hashing

## Project Structure

```text
fit&fine/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── constants/fitness.js
│   │   ├── middleware/{auth.js,errorHandler.js}
│   │   ├── models/{User,Activity,Goal,Challenge,Team,UserBadge}.js
│   │   ├── routes/{auth,profile,activities,goals,challenges,teams,dashboard,leaderboard,achievements,analytics}.js
│   │   ├── seeds/seedData.js
│   │   ├── services/statsService.js
│   │   ├── utils/dateUtils.js
│   │   └── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js
    │   ├── components/{AppLayout,ActivityModal,Avatar,Logo,ProtectedRoute}.jsx
    │   ├── constants/fitness.js
    │   ├── context/{AuthContext,ToastContext}.jsx
    │   └── pages/{LandingPage,LoginPage,RegisterPage,OnboardingPage,DashboardPage,ActivitiesPage,GoalsPage,ChallengesPage,ChallengeDetailPage,TeamsPage,TeamDetailPage,LeaderboardPage,AchievementsPage,AnalyticsPage,ProfilePage}.jsx
    └── package.json
```

## Setup & Running Locally

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or set `MONGODB_URI` in `backend/.env`).

### 2. Backend Setup
```bash
cd backend
npm install
# Optional: seed demo students, teams, activities, and challenges
npm run seed
# Start API server (port 5000)
npm run dev
```
*(Note: The 5 official campus challenges are also seeded automatically on first server startup if none exist.)*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.
