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

export async function createTeam(_input: unknown) {
  throw Object.assign(new Error('Team validation is not implemented yet'), { status: 501 });
}

export async function getLeaderboard() {
  return [];
}

export async function suggestWorkouts(_userEmail: string) {
  return Workout.find().limit(1).lean();
}

export { User };
