import { NotificationItem, Role } from '../types';
import { readCollection, simulateLatency, writeCollection } from './storage';

interface CreateNotificationInput {
  recipientRole: Role | 'all';
  recipientUserId?: string;
  title: string;
  message: string;
  type: NotificationItem['type'];
  relatedBookingId?: string;
}

export function pushNotification(input: CreateNotificationInput): NotificationItem {
  const list = readCollection<NotificationItem[]>('NOTIFICATIONS', []);
  const item: NotificationItem = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    read: false,
    createdAt: new Date().toISOString(),
    ...input,
  };
  writeCollection('NOTIFICATIONS', [item, ...list].slice(0, 100), 'notifications');
  return item;
}

export async function getNotificationsForAccount(
  role: Role,
  userId: string
): Promise<NotificationItem[]> {
  await simulateLatency(60);
  const all = readCollection<NotificationItem[]>('NOTIFICATIONS', []);
  return all
    .filter((n) => {
      if (n.recipientRole === 'all') return true;
      if (role === 'admin') return n.recipientRole === 'admin';
      return n.recipientRole === 'user' && (!n.recipientUserId || n.recipientUserId === userId);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const all = readCollection<NotificationItem[]>('NOTIFICATIONS', []);
  const updated = all.map((n) => (n.id === notificationId ? { ...n, read: true } : n));
  writeCollection('NOTIFICATIONS', updated, 'notifications');
}

export async function markAllNotificationsRead(role: Role, userId: string): Promise<void> {
  const all = readCollection<NotificationItem[]>('NOTIFICATIONS', []);
  const updated = all.map((n) => {
    const matches =
      n.recipientRole === 'all' ||
      (role === 'admin' && n.recipientRole === 'admin') ||
      (role === 'user' &&
        n.recipientRole === 'user' &&
        (!n.recipientUserId || n.recipientUserId === userId));
    return matches ? { ...n, read: true } : n;
  });
  writeCollection('NOTIFICATIONS', updated, 'notifications');
}
