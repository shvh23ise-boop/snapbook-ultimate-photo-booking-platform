import { AuthSession, Role, StoredUser, UserProfile } from '../types';
import { recordAuditEvent } from './auditService';
import {
  readCollection,
  readSession,
  simulateLatency,
  writeCollection,
  writeSession,
} from './storage';

const AVATAR_COLORS = [
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-sky-600',
  'bg-violet-600',
  'bg-amber-600',
];

function sanitizeUser(user: StoredUser): UserProfile {
  const { password: _password, ...safe } = user;
  return safe;
}

function createSessionToken(userId: string, role: Role): AuthSession {
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + 1000 * 60 * 60 * 12);
  return {
    token: `sb_${role}_${btoa(`${userId}:${issuedAt.getTime()}`).replace(/=/g, '')}`,
    userId,
    role,
    issuedAt: issuedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };
}

export async function restoreActiveSession(): Promise<{
  session: AuthSession | null;
  user: UserProfile | null;
}> {
  await simulateLatency(110);
  const session = readSession();
  if (!session) return { session: null, user: null };

  const users = readCollection<StoredUser[]>('USERS', []);
  const found = users.find((u) => u.id === session.userId && u.role === session.role);
  if (!found || found.status === 'suspended') {
    writeSession(null);
    return { session: null, user: null };
  }
  return { session, user: sanitizeUser(found) };
}

export async function loginUserAccount(
  email: string,
  password: string
): Promise<{ session: AuthSession; user: UserProfile }> {
  await simulateLatency(220);
  const normalizedEmail = email.trim().toLowerCase();
  const users = readCollection<StoredUser[]>('USERS', []);
  const found = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.role === 'user'
  );

  if (!found || found.password !== password) {
    recordAuditEvent({
      actorId: 'anonymous',
      actorName: normalizedEmail || 'Unknown',
      actorRole: 'system',
      action: 'AUTH_DENIED',
      targetType: 'auth',
      targetId: normalizedEmail || 'user-login',
      summary: `Failed user portal sign-in attempt for ${normalizedEmail || 'empty email'}.`,
    });
    throw new Error('Invalid email address or password.');
  }

  if (found.status === 'suspended') {
    recordAuditEvent({
      actorId: found.id,
      actorName: found.name,
      actorRole: 'user',
      action: 'AUTH_DENIED',
      targetType: 'auth',
      targetId: found.id,
      summary: `Blocked suspended user ${found.email} from signing in.`,
    });
    throw new Error('This account has been suspended by an administrator. Please contact studio support.');
  }

  const session = createSessionToken(found.id, 'user');
  writeSession(session);

  recordAuditEvent({
    actorId: found.id,
    actorName: found.name,
    actorRole: 'user',
    action: 'AUTH_LOGIN',
    targetType: 'auth',
    targetId: found.id,
    summary: `Client ${found.name} signed into User Portal.`,
  });

  return { session, user: sanitizeUser(found) };
}

export async function registerUserAccount(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  organization?: string;
  city?: string;
}): Promise<{ session: AuthSession; user: UserProfile }> {
  await simulateLatency(250);
  const normalizedEmail = input.email.trim().toLowerCase();
  const users = readCollection<StoredUser[]>('USERS', []);

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const newUser: StoredUser = {
    id: `usr-${Date.now().toString().slice(-5)}`,
    name: input.name.trim(),
    email: normalizedEmail,
    password: input.password,
    phone: input.phone?.trim() || '',
    organization: input.organization?.trim() || 'Personal Client',
    city: input.city?.trim() || 'Bengaluru',
    role: 'user',
    status: 'active',
    avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length],
    createdAt: new Date().toISOString(),
  };

  writeCollection('USERS', [...users, newUser], 'users');

  const session = createSessionToken(newUser.id, 'user');
  writeSession(session);

  recordAuditEvent({
    actorId: newUser.id,
    actorName: newUser.name,
    actorRole: 'user',
    action: 'AUTH_REGISTER',
    targetType: 'user',
    targetId: newUser.id,
    summary: `Registered new client account (${newUser.email}).`,
  });

  return { session, user: sanitizeUser(newUser) };
}

export async function loginAdminAccount(
  identifier: string,
  password: string
): Promise<{ session: AuthSession; user: UserProfile }> {
  await simulateLatency(240);
  const normalized = identifier.trim().toLowerCase();
  const users = readCollection<StoredUser[]>('USERS', []);

  const found = users.find(
    (u) =>
      u.role === 'admin' &&
      (u.username?.toLowerCase() === normalized || u.email.toLowerCase() === normalized)
  );

  if (!found || found.password !== password) {
    recordAuditEvent({
      actorId: 'anonymous',
      actorName: normalized || 'Unknown Admin',
      actorRole: 'system',
      action: 'AUTH_DENIED',
      targetType: 'auth',
      targetId: normalized || 'admin-login',
      summary: `Rejected unauthorized admin portal login attempt (${normalized || 'empty'}).`,
    });
    throw new Error('Invalid administrator credentials. Access denied.');
  }

  const session = createSessionToken(found.id, 'admin');
  writeSession(session);

  recordAuditEvent({
    actorId: found.id,
    actorName: found.name,
    actorRole: 'admin',
    action: 'AUTH_LOGIN',
    targetType: 'auth',
    targetId: found.id,
    summary: `Administrator ${found.name} authenticated into Command Center.`,
  });

  return { session, user: sanitizeUser(found) };
}

export async function logoutSession(user: UserProfile | null): Promise<void> {
  await simulateLatency(80);
  if (user) {
    recordAuditEvent({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'AUTH_LOGOUT',
      targetType: 'auth',
      targetId: user.id,
      summary: `${user.role === 'admin' ? 'Administrator' : 'Client'} ${user.name} signed out.`,
    });
  }
  writeSession(null);
}
