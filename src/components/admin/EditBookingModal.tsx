import React, { useEffect, useMemo, useState } from 'react';
import { Booking, BookingStatus, PaymentMethod, UserProfile } from '../../types';
import {
  calculateBookingPrice,
  getPhotographers,
  getServices,
} from '../../services/catalogService';
import { createBooking, updateBooking } from '../../services/bookingService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatINR, getTodayISO } from '../../utils/formatters';
import { Modal } from '../common/Modal';

interface EditBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
  users: UserProfile[];
  onSaved: () => void;
}

const STATUSES: BookingStatus[] = ['pending', 'approved', 'completed', 'rejected', 'cancelled'];
const PAYMENTS: PaymentMethod[] = ['Credit Card', 'Debit Card', 'UPI', 'Wallet'];

export const EditBookingModal: React.FC<EditBookingModalProps> = ({
  isOpen,
  onClose,
  booking,
  users,
  onSaved,
}) => {
  const { user: adminUser } = useAuth();
  const { showToast } = useToast();
  const services = useMemo(() => getServices(), []);
  const photographers = useMemo(() => getPhotographers(), []);

  const isCreateMode = booking === null;

  const [clientUserId, setClientUserId] = useState(users[0]?.id || '');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [photographerId, setPhotographerId] = useState(photographers[0]?.id || '');
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState('10:00');
  const [hours, setHours] = useState(4);
  const [amount, setAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Credit Card');
  const [status, setStatus] = useState<BookingStatus>('approved');
  const [location, setLocation] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (booking) {
      setClientUserId(booking.userId);
      setServiceId(booking.serviceId);
      setPhotographerId(booking.photographerId);
      setDate(booking.date);
      setTime(booking.time);
      setHours(booking.hours);
      setAmount(booking.amount);
      setPaymentMethod(booking.paymentMethod);
      setStatus(booking.status);
      setLocation(booking.location);
      setAdminNotes(booking.adminNotes || '');
    } else {
      const defSrv = services[0];
      setClientUserId(users.find((u) => u.status === 'active')?.id || users[0]?.id || '');
      setServiceId(defSrv.id);
      setPhotographerId(photographers[0].id);
      setDate(getTodayISO());
      setTime('10:30');
      setHours(defSrv.defaultHours);
      setAmount(calculateBookingPrice(defSrv.id, defSrv.defaultHours));
      setPaymentMethod('Credit Card');
      setStatus('approved');
      setLocation('SnapBook Flagship Studio A');
      setAdminNotes('');
    }
  }, [isOpen, booking, services, photographers, users]);

  const handleRecalculate = (nextServiceId: string, nextHours: number) => {
    setServiceId(nextServiceId);
    setHours(nextHours);
    setAmount(calculateBookingPrice(nextServiceId, nextHours));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser) return;
    if (!location.trim()) {
      setErrorMsg('Venue / studio location is required.');
      return;
    }
    if (!date || !time) {
      setErrorMsg('Date and start time are required.');
      return;
    }

    setSaving(true);
    try {
      if (isCreateMode) {
        if (!clientUserId) {
          setErrorMsg('Please select a client account.');
          setSaving(false);
          return;
        }
        const created = await createBooking(
          {
            userId: clientUserId,
            serviceId,
            photographerId,
            date,
            time,
            hours,
            paymentMethod,
            location,
            notes: adminNotes,
          },
          adminUser
        );
        showToast({
          variant: 'success',
          title: `Created Booking ${created.id}`,
          description: `Scheduled for ${created.userName}.`,
        });
      } else {
        await updateBooking(
          booking.id,
          {
            serviceId,
            photographerId,
            date,
            time,
            hours,
            amount,
            paymentMethod,
            status,
            location,
            adminNotes,
          },
          adminUser
        );
        showToast({
          variant: 'success',
          title: `Updated Booking ${booking.id}`,
          description: 'Booking details and status saved.',
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save booking.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCreateMode ? 'Create Client Booking' : `Edit Booking #${booking.id}`}
      subtitle={
        isCreateMode
          ? 'Schedule a confirmed studio session on behalf of a client'
          : `Client: ${booking.userName} (${booking.userEmail})`
      }
      size="lg"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {errorMsg && (
          <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {errorMsg}
          </p>
        )}

        {isCreateMode && (
          <div>
            <label htmlFor="admin-book-client" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Client Account
            </label>
            <select
              id="admin-book-client"
              value={clientUserId}
              onChange={(e) => setClientUserId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email}) {u.status === 'suspended' ? '— Suspended' : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="admin-book-service" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Service Package
            </label>
            <select
              id="admin-book-service"
              value={serviceId}
              onChange={(e) => handleRecalculate(e.target.value, hours)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="admin-book-ph" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Assigned Photographer
            </label>
            <select
              id="admin-book-ph"
              value={photographerId}
              onChange={(e) => setPhotographerId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {photographers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.specialty}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="admin-book-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Date
            </label>
            <input
              id="admin-book-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="admin-book-time" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Time
            </label>
            <input
              id="admin-book-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="admin-book-hours" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Duration (Hours)
            </label>
            <input
              id="admin-book-hours"
              type="number"
              min={1}
              max={16}
              value={hours}
              onChange={(e) => handleRecalculate(serviceId, Math.max(1, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="admin-book-amount" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Amount (₹)
            </label>
            <input
              id="admin-book-amount"
              type="number"
              min={0}
              step={500}
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <span className="mt-1 block text-[11px] text-slate-400">
              Formatted: {formatINR(amount)}
            </span>
          </div>

          <div>
            <label htmlFor="admin-book-payment" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Payment Method
            </label>
            <select
              id="admin-book-payment"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {PAYMENTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {!isCreateMode && (
            <div>
              <label htmlFor="admin-book-status" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Booking Status
              </label>
              <select
                id="admin-book-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingStatus)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm capitalize dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="admin-book-loc" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Location / Studio
          </label>
          <input
            id="admin-book-loc"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="admin-book-notes" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Administrative Notes (Visible to Client)
          </label>
          <textarea
            id="admin-book-notes"
            rows={2}
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="Crew instructions, confirmation notes, or rejection reason..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : isCreateMode ? 'Create Booking' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
