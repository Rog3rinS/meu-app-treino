import { Q } from '@nozbe/watermelondb';

import { getCurrentUser } from '../services/auth';

export function getUserId(): string | null {
  return getCurrentUser()?.id ?? null;
}

export function requireUserId(): string {
  const userId = getUserId();
  if (!userId) throw new Error('[db] Missing authenticated user');
  return userId;
}

export function whereUserId(userId: string) {
  return Q.where('user_id', userId);
}

export function setOwnerAndTimestampsOnCreate(record: any, userId: string) {
  const now = Date.now();
  record.userId = userId;
  record._raw.created_at = now;
  record._raw.updated_at = now;
}

export function bumpUpdatedAt(record: any) {
  record._raw.updated_at = Date.now();
}
