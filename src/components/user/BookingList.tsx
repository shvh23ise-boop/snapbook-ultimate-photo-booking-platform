import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Clock,
  CreditCard,
  MapPin,
  Search,
  User,
  XCircle,
} from 'lucide-react';
import { Booking, BookingStatus } from '../../types';
import { updateBooking } from '../../services/bookingService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate, formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface BookingListProps {
  bookings: Booking[];
  onRefresh: () => void;
  onNewBooking: () => void;
}

const STATUS_FILTERS: Array<{ id: BookingStatus | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'rejected', label: 'Rejected' },
];

export const BookingList: React.FC<BookingListProps> = ({
  bookings,
  onRefresh,
  onNewBooking,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        b.photographerName.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, debouncedSearch]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget || !user) return;
    setBusy(true);
    try {
      await updateBooking(cancelTarget.id, { status: 'cancelled' }, user);
      showToast({
        variant: 'info',
        title: `Booking ${cancelTarget.id} cancelled`,
        description: 'Studio administrators have been notified.',
      });
      setCancelTarget(null);
      onRefresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Failed to cancel booking',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((tab) => {
            const count =
              tab.id === 'all'
                ? bookings.length
                : bookings.filter((b) => b.status === tab.id).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
                  statusFilter === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, service, studio..."
            aria-label="Search bookings"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title={bookings.length === 0 ? 'No studio sessions booked yet' : 'No bookings match your filters'}
          description={
            bookings.length === 0
              ? 'Schedule your first photography session with one of our verified specialists.'
              : 'Try adjusting your status filter or search query.'
          }
          actionLabel={bookings.length === 0 ? 'Book Your First Session' : undefined}
          onAction={bookings.length === 0 ? onNewBooking : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      #{booking.id}
                    </span>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-white">
                      {booking.serviceName}
                    </h3>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>{booking.photographerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>{formatDate(booking.date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>
                      {booking.time} • {booking.hours} {booking.hours === 1 ? 'hr' : 'hrs'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>{booking.paymentMethod}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>{booking.location}</span>
                </div>

                {booking.adminNotes && (
                  <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                    <span className="font-semibold">Studio Note:</span> {booking.adminNotes}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-slate-400">
                    Session Total
                  </span>
                  <p className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                    {formatINR(booking.amount)}
                  </p>
                </div>

                {(booking.status === 'pending' || booking.status === 'approved') && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(booking)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Cancel Session
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Studio Booking?"
        message={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.serviceName} (#${cancelTarget.id}) scheduled for ${formatDate(cancelTarget.date)}?`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
        variant="danger"
        isBusy={busy}
      />
    </div>
  );
};
