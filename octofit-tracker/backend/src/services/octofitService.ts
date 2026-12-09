import { isObjectIdOrHexString } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (
    typeof input !== 'object' || input === null ||
    !('userId' in input) || typeof input.userId !== 'string' || !isObjectIdOrHexString(input.userId) ||
    !('teamId' in input) || typeof input.teamId !== 'string' || !isObjectIdOrHexString(input.teamId) ||
    !('type' in input) || typeof input.type !== 'string' ||
    !('minutes' in input) || typeof input.minutes !== 'number' || !Number.isFinite(input.minutes)
  ) {
    throw Object.assign(new Error('Activity requires valid userId, teamId, type, and minutes'), { status: 400 });
  }

  const activity = new Activity({
    user: input.userId,
    team: input.teamId,
    type: input.type,
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
  const validationError = activity.validateSync();
  if (validationError) {
    throw Object.assign(validationError, { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: input.userId }),
    Team.exists({ _id: input.teamId }),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity user and team must exist'), { status: 400 });
  }

  return activity.save();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (
    typeof input !== 'object' || input === null ||
    !('name' in input) || typeof input.name !== 'string' ||
    !('mascot' in input) || typeof input.mascot !== 'string' ||
    ('members' in input && (
      !Array.isArray(input.members) ||
      !input.members.every((member: unknown) => typeof member === 'string' && isObjectIdOrHexString(member))
    ))
  ) {
    throw Object.assign(new Error('Team requires name, mascot, and an optional array of member IDs'), { status: 400 });
  }

  const team = new Team({
    name: input.name,
    mascot: input.mascot,
    members: 'members' in input ? input.members : [],
  });
  const validationError = team.validateSync();
  if (validationError) {
    throw Object.assign(validationError, { status: 400 });
  }

  return team.save();
}

export async function getLeaderboard() {
  const entries = await Activity.aggregate<{ teamName: string; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $lookup: { from: Team.collection.name, localField: '_id', foreignField: '_id', as: 'team' } },
    { $unwind: '$team' },
    { $sort: { totalPoints: -1, 'team.name': 1, _id: 1 } },
    { $project: { _id: 0, teamName: '$team.name', totalPoints: 1 } },
  ]);
  return entries.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const [pattern] = await Activity.aggregate<{ _id: string; totalMinutes: number }>([
    { $match: { user: user._id } },
    { $group: { _id: '$type', totalMinutes: { $sum: '$minutes' } } },
    { $sort: { totalMinutes: -1, _id: 1 } },
    { $limit: 1 },
  ]);
  const activityFocus: Partial<Record<string, string>> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'endurance',
    strength: 'strength',
  };
  const patternFocus = pattern && activityFocus[pattern._id];
  const focus = patternFocus ?? user.fitnessGoal;
  const reason = patternFocus
    ? `Based on your ${pattern._id} activity pattern.`
    : `Matches your ${user.fitnessGoal} fitness goal.`;
  const workouts = await Workout.find({ focus }).sort({ title: 1, _id: 1 }).lean();
  return workouts.map((workout) => ({ ...workout, reason }));
}

export { User };
