import { Booking, StoredUser, UserProfile, UserStatus } from '../types';
import { recordAuditEvent } from './auditService';
import { readCollection, simulateLatency, writeCollection } from './storage';

function sanitizeUser(user: StoredUser): UserProfile {
  const { password: _password, ...safe } = user;
  return safe;
}

export async function listClientUsers(): Promise<UserProfile[]> {
  await simulateLatency(110);
  const users = readCollection<StoredUser[]>('USERS', []);
  return users
    .filter((u) => u.role === 'user')
    .map(sanitizeUser)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function updateUserProfile(
  userId: string,
  updates: {
    name: string;
    phone: string;
    organization: string;
    city: string;
    avatarUrl?: string;
  },
  actor: UserProfile
): Promise<UserProfile> {
  await simulateLatency(160);
  const users = readCollection<StoredUser[]>('USERS', []);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('User profile not found.');

  const prev = users[idx];
  const updatedUser: StoredUser = {
    ...prev,
    name: updates.name.trim(),
    phone: updates.phone.trim(),
    organization: updates.organization.trim(),
    city: updates.city.trim(),
    avatarUrl: updates.avatarUrl?.trim() || undefined,
  };

  const nextUsers = [...users];
  nextUsers[idx] = updatedUser;
  writeCollection('USERS', nextUsers, 'users');

  // Keep denormalized userName synchronized across bookings
  if (prev.name !== updatedUser.name) {
    const bookings = readCollection<Booking[]>('BOOKINGS', []);
    const syncedBookings = bookings.map((b) =>
      b.userId === userId ? { ...b, userName: updatedUser.name } : b
    );
    writeCollection('BOOKINGS', syncedBookings, 'bookings');
  }

  recordAuditEvent({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'PROFILE_UPDATED',
    targetType: 'profile',
    targetId: userId,
    summary: `Updated profile details for ${updatedUser.name}.`,
  });

  return sanitizeUser(updatedUser);
}

export async function updateUserAccountStatus(
  userId: string,
  status: UserStatus,
  actor: UserProfile
): Promise<UserProfile> {
  await simulateLatency(150);
  const users = readCollection<StoredUser[]>('USERS', []);
  const idx = users.findIndex((u) => u.id === userId && u.role === 'user');
  if (idx === -1) throw new Error('Client account not found.');

  const nextUsers = [...users];
  nextUsers[idx] = { ...nextUsers[idx], status };
  writeCollection('USERS', nextUsers, 'users');

  recordAuditEvent({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'USER_STATUS_UPDATED',
    targetType: 'user',
    targetId: userId,
    summary: `Set account status for ${nextUsers[idx].name} (${nextUsers[idx].email}) to ${status}.`,
  });

  return sanitizeUser(nextUsers[idx]);
}

export async function deleteClientUser(userId: string, actor: UserProfile): Promise<void> {
  await simulateLatency(150);
  const users = readCollection<StoredUser[]>('USERS', []);
  const target = users.find((u) => u.id === userId && u.role === 'user');
  if (!target) throw new Error('Client account not found or protected.');

  writeCollection(
    'USERS',
    users.filter((u) => u.id !== userId),
    'users'
  );

  recordAuditEvent({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'USER_DELETED',
    targetType: 'user',
    targetId: userId,
    summary: `Removed client account ${target.name} (${target.email}).`,
  });
}
