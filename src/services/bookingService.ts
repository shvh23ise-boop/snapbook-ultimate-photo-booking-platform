import {
  Booking,
  BookingStatus,
  CreateBookingInput,
  StoredUser,
  UpdateBookingInput,
  UserProfile,
} from '../types';
import { recordAuditEvent } from './auditService';
import { calculateBookingPrice, getPhotographerById, getServiceById } from './catalogService';
import { pushNotification } from './notificationService';
import { readCollection, simulateLatency, writeCollection } from './storage';

export async function listAllBookings(): Promise<Booking[]> {
  await simulateLatency(120);
  const bookings = readCollection<Booking[]>('BOOKINGS', []);
  return [...bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function listBookingsByUser(userId: string): Promise<Booking[]> {
  await simulateLatency(120);
  const bookings = readCollection<Booking[]>('BOOKINGS', []);
  return bookings
    .filter((b) => b.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createBooking(
  input: CreateBookingInput,
  actor: UserProfile
): Promise<Booking> {
  await simulateLatency(180);
  const service = getServiceById(input.serviceId);
  const photographer = getPhotographerById(input.photographerId);
  const users = readCollection<StoredUser[]>('USERS', []);
  const targetUser = users.find((u) => u.id === input.userId);

  if (!service) throw new Error('Selected photography service was not found.');
  if (!photographer) throw new Error('Selected photographer was not found.');
  if (!targetUser) throw new Error('Client account record not found.');

  const bookings = readCollection<Booking[]>('BOOKINGS', []);
  const nextNum =
    bookings.reduce((max, b) => {
      const parsed = Number(b.id.replace(/\D/g, ''));
      return Number.isFinite(parsed) && parsed > max ? parsed : max;
    }, 2045) + 1;

  const now = new Date().toISOString();
  const amount = calculateBookingPrice(service.id, input.hours);

  const created: Booking = {
    id: `SB-${nextNum}`,
    userId: targetUser.id,
    userName: targetUser.name,
    userEmail: targetUser.email,
    serviceId: service.id,
    serviceName: service.name,
    serviceCategory: service.slug,
    photographerId: photographer.id,
    photographerName: photographer.name,
    date: input.date,
    time: input.time,
    hours: input.hours,
    amount,
    paymentMethod: input.paymentMethod,
    location: input.location.trim(),
    notes: (input.notes || '').trim(),
    status: actor.role === 'admin' ? 'approved' : 'pending',
    createdAt: now,
    updatedAt: now,
  };

  writeCollection('BOOKINGS', [created, ...bookings], 'bookings');

  pushNotification({
    recipientRole: 'admin',
    title: `New Booking ${created.id}`,
    message: `${created.userName} requested ${created.serviceName} (${created.hours} hrs) on ${created.date}.`,
    type: 'info',
    relatedBookingId: created.id,
  });

  if (actor.role === 'admin') {
    pushNotification({
      recipientRole: 'user',
      recipientUserId: created.userId,
      title: `Session Scheduled (${created.id})`,
      message: `Admin scheduled ${created.serviceName} with ${created.photographerName} for ${created.date}.`,
      type: 'success',
      relatedBookingId: created.id,
    });
  }

  recordAuditEvent({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'BOOKING_CREATED',
    targetType: 'booking',
    targetId: created.id,
    summary: `Created booking ${created.id} for ${created.serviceName} (${created.hours} hrs, ₹${created.amount.toLocaleString('en-IN')}).`,
  });

  return created;
}

export async function updateBooking(
  bookingId: string,
  updates: UpdateBookingInput,
  actor: UserProfile
): Promise<Booking> {
  await simulateLatency(160);
  const bookings = readCollection<Booking[]>('BOOKINGS', []);
  const index = bookings.findIndex((b) => b.id === bookingId);
  if (index === -1) throw new Error(`Booking ${bookingId} was not found.`);

  const current = bookings[index];
  const service = updates.serviceId ? getServiceById(updates.serviceId) : getServiceById(current.serviceId);
  const photographer = updates.photographerId
    ? getPhotographerById(updates.photographerId)
    : getPhotographerById(current.photographerId);

  const nextHours = updates.hours ?? current.hours;
  const nextServiceId = service?.id ?? current.serviceId;
  const recalculatedAmount =
    updates.amount !== undefined
      ? updates.amount
      : updates.serviceId !== undefined || updates.hours !== undefined
        ? calculateBookingPrice(nextServiceId, nextHours)
        : current.amount;

  const updated: Booking = {
    ...current,
    ...updates,
    serviceId: nextServiceId,
    serviceName: service?.name ?? current.serviceName,
    serviceCategory: service?.slug ?? current.serviceCategory,
    photographerId: photographer?.id ?? current.photographerId,
    photographerName: photographer?.name ?? current.photographerName,
    hours: nextHours,
    amount: recalculatedAmount,
    updatedAt: new Date().toISOString(),
  };

  const nextList = [...bookings];
  nextList[index] = updated;
  writeCollection('BOOKINGS', nextList, 'bookings');

  const statusChanged = updates.status && updates.status !== current.status;
  if (statusChanged && updates.status) {
    const actionMap: Record<BookingStatus, 'BOOKING_APPROVED' | 'BOOKING_REJECTED' | 'BOOKING_COMPLETED' | 'BOOKING_CANCELLED' | 'BOOKING_UPDATED'> = {
      approved: 'BOOKING_APPROVED',
      rejected: 'BOOKING_REJECTED',
      completed: 'BOOKING_COMPLETED',
      cancelled: 'BOOKING_CANCELLED',
      pending: 'BOOKING_UPDATED',
    };

    const notifMap: Record<BookingStatus, { title: string; type: 'success' | 'error' | 'info' | 'warning'; msg: string }> = {
      approved: {
        title: `Booking Approved (${updated.id})`,
        type: 'success',
        msg: `Your ${updated.serviceName} session on ${updated.date} has been confirmed.`,
      },
      rejected: {
        title: `Booking Declined (${updated.id})`,
        type: 'error',
        msg: updated.adminNotes || `Your ${updated.serviceName} request for ${updated.date} could not be accommodated.`,
      },
      completed: {
        title: `Session Completed (${updated.id})`,
        type: 'success',
        msg: `${updated.serviceName} with ${updated.photographerName} is marked completed.`,
      },
      cancelled: {
        title: `Booking Cancelled (${updated.id})`,
        type: 'warning',
        msg: `${updated.serviceName} scheduled for ${updated.date} was cancelled.`,
      },
      pending: {
        title: `Booking Updated (${updated.id})`,
        type: 'info',
        msg: `${updated.serviceName} status moved to pending review.`,
      },
    };

    if (actor.role === 'admin') {
      const info = notifMap[updates.status];
      pushNotification({
        recipientRole: 'user',
        recipientUserId: updated.userId,
        title: info.title,
        message: info.msg,
        type: info.type,
        relatedBookingId: updated.id,
      });
    } else if (updates.status === 'cancelled') {
      pushNotification({
        recipientRole: 'admin',
        title: `Client Cancelled ${updated.id}`,
        message: `${updated.userName} cancelled ${updated.serviceName} scheduled for ${updated.date}.`,
        type: 'warning',
        relatedBookingId: updated.id,
      });
    }

    recordAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: actionMap[updates.status],
      targetType: 'booking',
      targetId: updated.id,
      summary: `Changed booking ${updated.id} status from ${current.status} to ${updates.status}.`,
    });
  } else {
    recordAuditEvent({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'BOOKING_UPDATED',
      targetType: 'booking',
      targetId: updated.id,
      summary: `Updated booking ${updated.id} (${updated.serviceName}, ${updated.date} at ${updated.time}).`,
    });
  }

  return updated;
}

export async function deleteBooking(bookingId: string, actor: UserProfile): Promise<void> {
  await simulateLatency(140);
  const bookings = readCollection<Booking[]>('BOOKINGS', []);
  const target = bookings.find((b) => b.id === bookingId);
  if (!target) throw new Error(`Booking ${bookingId} was not found.`);

  const remaining = bookings.filter((b) => b.id !== bookingId);
  writeCollection('BOOKINGS', remaining, 'bookings');

  recordAuditEvent({
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action: 'BOOKING_DELETED',
    targetType: 'booking',
    targetId: bookingId,
    summary: `Permanently deleted booking ${bookingId} (${target.userName} — ${target.serviceName}).`,
  });
}
