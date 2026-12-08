import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, CreditCard, MapPin, Sparkles, User } from 'lucide-react';
import { PaymentMethod } from '../../types';
import {
  calculateBookingPrice,
  getPhotographers,
  getServices,
} from '../../services/catalogService';
import { createBooking } from '../../services/bookingService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatINR, getTodayISO } from '../../utils/formatters';
import { ValidationErrors, validateFutureDate } from '../../utils/validators';
import { cn } from '../../utils/cn';
import { Modal } from '../common/Modal';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
  initialPhotographerId?: string;
  onCreated?: () => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['Credit Card', 'Debit Card', 'UPI', 'Wallet'];
const QUICK_TIMES = ['09:30', '11:30', '14:30', '17:00'];

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialServiceId,
  initialPhotographerId,
  onCreated,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const services = useMemo(() => getServices(), []);
  const photographers = useMemo(() => getPhotographers(), []);

  const [serviceId, setServiceId] = useState(initialServiceId || services[0]?.id || '');
  const [photographerId, setPhotographerId] = useState(
    initialPhotographerId || photographers[0]?.id || ''
  );
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState('10:00');
  const [hours, setHours] = useState<number>(services[0]?.defaultHours || 4);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Credit Card');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? services[0],
    [services, serviceId]
  );

  useEffect(() => {
    if (!isOpen) return;
    const nextService = services.find((s) => s.id === initialServiceId) ?? services[0];
    setServiceId(nextService.id);
    setHours(nextService.defaultHours);
    if (initialPhotographerId) {
      setPhotographerId(initialPhotographerId);
    } else {
      const matched = photographers.find((p) => p.categories.includes(nextService.slug));
      setPhotographerId(matched?.id ?? photographers[0].id);
    }
    setDate(getTodayISO());
    setTime('10:30');
    setPaymentMethod('Credit Card');
    setLocation('');
    setNotes('');
    setErrors({});
  }, [isOpen, initialServiceId, initialPhotographerId, services, photographers]);

  const handleServiceChange = (nextId: string) => {
    setServiceId(nextId);
    const srv = services.find((s) => s.id === nextId);
    if (srv) {
      setHours(srv.defaultHours);
      const currentPh = photographers.find((p) => p.id === photographerId);
      if (!currentPh || !currentPh.categories.includes(srv.slug)) {
        const recommended = photographers.find((p) => p.categories.includes(srv.slug));
        if (recommended) setPhotographerId(recommended.id);
      }
    }
  };

  const estimatedTotal = useMemo(
    () => calculateBookingPrice(serviceId, hours),
    [serviceId, hours]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const nextErrors: ValidationErrors = {
      date: validateFutureDate(date),
      time: !time ? 'Select a preferred start time.' : undefined,
      location:
        location.trim().length < 3
          ? 'Please specify a studio pod or venue address (min 3 characters).'
          : undefined,
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const created = await createBooking(
        {
          userId: user.id,
          serviceId,
          photographerId,
          date,
          time,
          hours,
          paymentMethod,
          location,
          notes,
        },
        user
      );

      showToast({
        variant: 'success',
        title: `Booking Request Submitted (${created.id})`,
        description: `${created.serviceName} with ${created.photographerName} is now pending studio confirmation.`,
      });
      onCreated?.();
      onClose();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Could not create booking',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Photography Session"
      subtitle="Transparent package pricing with instant studio queue submission"
      size="lg"
    >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="booking-service"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Photography Service
            </label>
            <select
              id="booking-service"
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (From {formatINR(s.basePrice)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="booking-photographer"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Lead Photographer
            </label>
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="booking-photographer"
                value={photographerId}
                onChange={(e) => setPhotographerId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {photographers.map((p) => {
                  const isMatch = selectedService && p.categories.includes(selectedService.slug);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.specialty} {isMatch ? '★ Recommended' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="booking-date"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Session Date
            </label>
            <div className="relative mt-1.5">
              <Calendar
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="booking-date"
                type="date"
                min={getTodayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-invalid={Boolean(errors.date)}
                className={cn(
                  'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 dark:bg-slate-950 dark:text-white',
                  errors.date ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                )}
              />
            </div>
            {errors.date && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.date}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-time"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Start Time
            </label>
            <div className="relative mt-1.5">
              <Clock
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="booking-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                aria-invalid={Boolean(errors.time)}
                className={cn(
                  'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 dark:bg-slate-950 dark:text-white',
                  errors.time ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                )}
              />
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {QUICK_TIMES.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTime(slot)}
                  className={cn(
                    'rounded-md px-1.5 py-0.5 text-[11px] font-medium transition',
                    time === slot
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="booking-hours"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Duration ({hours} {hours === 1 ? 'hr' : 'hrs'})
            </label>
            <input
              id="booking-hours"
              type="range"
              min={selectedService?.minHours ?? 1}
              max={selectedService?.maxHours ?? 12}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-3.5 w-full accent-indigo-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{selectedService?.minHours ?? 1} hr min</span>
              <span>{selectedService?.maxHours ?? 12} hrs max</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="booking-location"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Shoot Location / Studio Pod <span className="text-rose-500">*</span>
            </label>
            <div className="relative mt-1.5">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="booking-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-invalid={Boolean(errors.location)}
                placeholder="e.g., SnapBook Indiranagar Studio A"
                className={cn(
                  'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 dark:bg-slate-950 dark:text-white',
                  errors.location ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                )}
              />
            </div>
            {errors.location && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.location}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="booking-payment"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Payment Method
            </label>
            <div className="relative mt-1.5">
              <CreditCard
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="booking-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-notes"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
          >
            Creative Brief &amp; Requirements
          </label>
          <textarea
            id="booking-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional: backdrop preferences, dress changes, or delivery timeline notes..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {/* Live Pricing Summary */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                {selectedService?.name} • {hours} {hours === 1 ? 'hour' : 'hours'} •{' '}
                {selectedService?.turnaroundDays}-day delivery SLA
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-600 dark:text-slate-400">Total Estimate</span>
              <p className="text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                {formatINR(estimatedTotal)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Submitting Request...' : 'Confirm Booking Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
