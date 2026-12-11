const express = require('express');
const crypto = require('crypto');
const Team = require('../models/Team');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const { protect } = require('../middleware/auth');
const { getWeekRange } = require('../utils/dateUtils');
const { syncUserEcosystem } = require('../services/statsService');

const router = express.Router();

function generateInviteCode() {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

async function computeTeamSummary(team, currentUserId) {
  const memberIds = team.members.map((m) => (m.user._id ? m.user._id : m.user));
  const { start: weekStart, end: weekEnd } = getWeekRange(new Date());

  const activities = await Activity.find({ user: { $in: memberIds } }).lean();

  let totalMinutes = 0;
  let totalSessions = 0;
  let weeklyMinutes = 0;
  let weeklySessions = 0;

  const memberMinutesMap = new Map();
  const memberSessionsMap = new Map();

  for (const act of activities) {
    const uid = act.user.toString();
    totalMinutes += act.duration;
    totalSessions += 1;

    const t = new Date(act.date).getTime();
    if (t >= weekStart.getTime() && t <= weekEnd.getTime()) {
      weeklyMinutes += act.duration;
      weeklySessions += 1;
      memberMinutesMap.set(uid, (memberMinutesMap.get(uid) || 0) + act.duration);
      memberSessionsMap.set(uid, (memberSessionsMap.get(uid) || 0) + 1);
    }
  }

  const leaderId = team.leader._id ? team.leader._id.toString() : team.leader.toString();
  const isMember = memberIds.some((id) => id.toString() === currentUserId.toString());
  const isLeader = leaderId === currentUserId.toString();
  const weeklyTarget = team.weeklyTargetMinutes || 450;
  const weeklyProgressPct = Math.min(100, Math.round((weeklyMinutes / weeklyTarget) * 100));

  return {
    _id: team._id,
    name: team.name,
    description: team.description,
    department: team.department,
    focusActivity: team.focusActivity,
    isPublic: team.isPublic,
    inviteCode: isMember ? team.inviteCode : undefined,
    weeklyTargetMinutes: weeklyTarget,
    weeklyProgressPct,
    membersCount: team.members.length,
    isMember,
    isLeader,
    stats: {
      totalMinutes,
      totalSessions,
      weeklyMinutes,
      weeklySessions,
    },
    memberMinutesMap,
    memberSessionsMap,
    createdAt: team.createdAt,
  };
}

// GET /api/teams
router.get('/', protect, async (req, res, next) => {
  try {
    const teams = await Team.find().sort({ createdAt: -1 }).lean();

    const enriched = await Promise.all(
      teams.map(async (team) => {
        const summary = await computeTeamSummary(team, req.user._id);
        delete summary.memberMinutesMap;
        delete summary.memberSessionsMap;
        return summary;
      })
    );

    res.json({ teams: enriched });
  } catch (err) {
    next(err);
  }
});

// GET /api/teams/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('members.user', 'name avatarColor fitnessLevel department stats')
      .lean();

    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    const summary = await computeTeamSummary(team, req.user._id);
    const memberIds = team.members.filter((m) => m.user).map((m) => m.user._id);

    const members = team.members
      .filter((m) => m.user)
      .map((m) => {
        const uid = m.user._id.toString();
        return {
          id: m.user._id,
          name: m.user.name,
          avatarColor: m.user.avatarColor,
          fitnessLevel: m.user.fitnessLevel,
          department: m.user.department,
          role: m.role,
          joinedAt: m.joinedAt,
          weeklyMinutes: summary.memberMinutesMap.get(uid) || 0,
          weeklySessions: summary.memberSessionsMap.get(uid) || 0,
          currentStreak: m.user.stats?.currentStreak || 0,
        };
      })
      .sort((a, b) => b.weeklyMinutes - a.weeklyMinutes);

    // Find challenges in which team members are participating
    const challenges = await Challenge.find({
      'participants.user': { $in: memberIds },
    }).lean();

    const teamChallenges = challenges.map((ch) => {
      const teamParticipants = ch.participants.filter((p) =>
        memberIds.some((id) => id.toString() === p.user.toString())
      );
      const combinedProgress = teamParticipants.reduce((s, p) => s + (p.progress || 0), 0);
      const completedMembers = teamParticipants.filter((p) => p.completed).length;
      return {
        _id: ch._id,
        title: ch.title,
        activityType: ch.activityType,
        targetValue: ch.targetValue,
        targetUnit: ch.targetUnit,
        participatingMembers: teamParticipants.length,
        completedMembers,
        combinedProgress,
      };
    });

    delete summary.memberMinutesMap;
    delete summary.memberSessionsMap;

    res.json({
      team: {
        ...summary,
        members,
        teamChallenges,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/teams
router.post('/', protect, async (req, res, next) => {
  try {
    const { name, description, department, focusActivity, isPublic, weeklyTargetMinutes } =
      req.body;

    if (!name || name.trim().length < 3) {
      return res.status(400).json({ message: 'Team name must be at least 3 characters.' });
    }

    const team = await Team.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      department: department ? department.trim() : 'Open Campus',
      focusActivity: focusActivity || 'All Activities',
      isPublic: isPublic !== undefined ? Boolean(isPublic) : true,
      weeklyTargetMinutes: Number(weeklyTargetMinutes) || 450,
      inviteCode: generateInviteCode(),
      leader: req.user._id,
      members: [{ user: req.user._id, role: 'leader', joinedAt: new Date() }],
    });

    const { newlyEarned } = await syncUserEcosystem(req.user._id);
    const summary = await computeTeamSummary(team.toObject(), req.user._id);
    delete summary.memberMinutesMap;
    delete summary.memberSessionsMap;

    res.status(201).json({
      message: `Team "${team.name}" created!`,
      team: summary,
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/teams/join-by-code
router.post('/join-by-code', protect, async (req, res, next) => {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode || !inviteCode.trim()) {
      return res.status(400).json({ message: 'Invite code is required.' });
    }

    const team = await Team.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
    if (!team) {
      return res.status(404).json({ message: 'No team found with that invite code.' });
    }

    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ message: 'You are already a member of this team.' });
    }

    team.members.push({ user: req.user._id, role: 'member', joinedAt: new Date() });
    await team.save();

    const { newlyEarned } = await syncUserEcosystem(req.user._id);
    res.json({
      message: `Joined "${team.name}"!`,
      teamId: team._id,
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/teams/:id/join
router.post('/:id/join', protect, async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ message: 'You are already a member of this team.' });
    }

    if (!team.isPublic) {
      return res.status(403).json({
        message: 'This team is invite-only. Please join using the team invite code.',
      });
    }

    team.members.push({ user: req.user._id, role: 'member', joinedAt: new Date() });
    await team.save();

    const { newlyEarned } = await syncUserEcosystem(req.user._id);
    res.json({
      message: `Welcome to ${team.name}!`,
      newlyEarnedBadges: newlyEarned,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/teams/:id/leave
router.post('/:id/leave', protect, async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    if (team.leader.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'Team leaders cannot leave without deleting the team.',
      });
    }

    const beforeLen = team.members.length;
    team.members = team.members.filter((m) => m.user.toString() !== req.user._id.toString());
    if (team.members.length === beforeLen) {
      return res.status(400).json({ message: 'You are not a member of this team.' });
    }

    await team.save();
    await syncUserEcosystem(req.user._id);
    res.json({ message: `You left ${team.name}.` });
  } catch (err) {
    next(err);
  }
});

// PUT /api/teams/:id (Authorized team leader only)
router.put('/:id', protect, async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    if (team.leader.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team leader can manage this team.' });
    }

    const { name, description, department, focusActivity, isPublic, weeklyTargetMinutes } =
      req.body;

    if (name !== undefined) team.name = String(name).trim();
    if (description !== undefined) team.description = String(description).trim();
    if (department !== undefined) team.department = String(department).trim();
    if (focusActivity !== undefined) team.focusActivity = focusActivity;
    if (isPublic !== undefined) team.isPublic = Boolean(isPublic);
    if (weeklyTargetMinutes !== undefined) team.weeklyTargetMinutes = Number(weeklyTargetMinutes);

    await team.save();
    res.json({ message: 'Team details updated successfully.', team });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/teams/:id/members/:memberId (Authorized team leader only)
router.delete('/:id/members/:memberId', protect, async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    if (team.leader.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team leader can remove members.' });
    }

    if (req.params.memberId === team.leader.toString()) {
      return res.status(400).json({ message: 'Cannot remove the team leader.' });
    }

    team.members = team.members.filter((m) => m.user.toString() !== req.params.memberId);
    await team.save();
    await syncUserEcosystem(req.params.memberId);

    res.json({ message: 'Member removed from team.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/teams/:id (Authorized team leader only)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    if (team.leader.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team leader can delete this team.' });
    }

    await Team.findByIdAndDelete(req.params.id);
    res.json({ message: `Team "${team.name}" deleted.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
