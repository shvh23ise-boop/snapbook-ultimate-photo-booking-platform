import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Check,
  CheckCheck,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Booking, BookingStatus, UserProfile } from '../../types';
import { deleteBooking, updateBooking } from '../../services/bookingService';
import { getServices } from '../../services/catalogService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { exportRowsToCSV, formatDate, formatINR } from '../../utils/formatters';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EditBookingModal } from './EditBookingModal';

interface BookingsTableProps {
  bookings: Booking[];
  users: UserProfile[];
  onRefresh: () => void;
}

type SortKey = 'date' | 'amount' | 'hours' | 'userName' | 'status';

export const BookingsTable: React.FC<BookingsTableProps> = ({
  bookings,
  users,
  onRefresh,
}) => {
  const { user: adminUser } = useAuth();
  const { showToast } = useToast();
  const services = useMemo(() => getServices(), []);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [editingBooking, setEditingBooking] = useState<Booking | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<Booking | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && b.serviceId !== serviceFilter) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.userName.toLowerCase().includes(q) ||
        b.userEmail.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q) ||
        b.photographerName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'amount' || sortKey === 'hours') {
        cmp = a[sortKey] - b[sortKey];
      } else {
        cmp = String(a[sortKey]).localeCompare(String(b[sortKey]));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [bookings, debouncedSearch, statusFilter, serviceFilter, sortKey, sortDir]);

  const handleQuickStatus = async (booking: Booking, nextStatus: BookingStatus) => {
    if (!adminUser) return;
    setBusyId(booking.id);
    try {
      await updateBooking(booking.id, { status: nextStatus }, adminUser);
      showToast({
        variant: nextStatus === 'rejected' ? 'warning' : 'success',
        title: `Booking #${booking.id} ${nextStatus}`,
        description: `${booking.userName} (${booking.serviceName}) status updated.`,
      });
      onRefresh();
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !adminUser) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteBooking(deleteTarget.id, adminUser);
      showToast({
        variant: 'info',
        title: `Booking #${deleteTarget.id} deleted`,
        description: 'Record removed and logged in audit trail.',
      });
      setDeleteTarget(null);
      onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCSV = () => {
    const rows = filteredAndSorted.map((b) => ({
      BookingID: b.id,
      Client: b.userName,
      Email: b.userEmail,
      Service: b.serviceName,
      Photographer: b.photographerName,
      Date: b.date,
      Time: b.time,
      Hours: b.hours,
      AmountINR: b.amount,
      PaymentMethod: b.paymentMethod,
      Status: b.status,
      Location: b.location,
    }));
    exportRowsToCSV(rows, `snapbook-bookings-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast({
      variant: 'success',
      title: 'Exported Bookings CSV',
      description: `${rows.length} record(s) downloaded.`,
    });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, client, photographer..."
              aria-label="Search bookings table"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <select
            aria-label="Filter by booking status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as BookingStatus | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by photography service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Services</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredAndSorted.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setEditingBooking(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Booking
          </button>
        </div>
      </div>

      {/* Table */}
      {filteredAndSorted.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching bookings found"
          description="Adjust your search term or status filters, or create a new client booking."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('all');
            setServiceFilter('all');
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Booking</th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('userName')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Client
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">Service &amp; Lead</th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Schedule
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('hours')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Duration
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('amount')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Amount
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      Status
                      <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-4 py-3.5 text-right">CRUD Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredAndSorted.map((b) => {
                  const isBusy = busyId === b.id;
                  return (
                    <tr
                      key={b.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          #{b.id}
                        </span>
                        <div className="text-[11px] text-slate-400">{b.paymentMethod}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {b.userName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {b.userEmail}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {b.serviceName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {b.photographerName}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {formatDate(b.date)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{b.time}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                        {b.hours} {b.hours === 1 ? 'hr' : 'hrs'}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap font-bold text-slate-900 tabular-nums dark:text-white">
                        {formatINR(b.amount)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {(b.status === 'pending' || b.status === 'rejected') && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleQuickStatus(b, 'approved')}
                              title="Approve booking"
                              aria-label={`Approve booking ${b.id}`}
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:opacity-50 dark:bg-emerald-950/60 dark:text-emerald-400 dark:hover:bg-emerald-600 dark:hover:text-white"
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}

                          {b.status === 'pending' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleQuickStatus(b, 'rejected')}
                              title="Reject booking"
                              aria-label={`Reject booking ${b.id}`}
                              className="rounded-lg bg-amber-50 p-1.5 text-amber-700 transition hover:bg-amber-600 hover:text-white disabled:opacity-50 dark:bg-amber-950/60 dark:text-amber-400 dark:hover:bg-amber-600 dark:hover:text-white"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}

                          {b.status === 'approved' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleQuickStatus(b, 'completed')}
                              title="Mark session completed"
                              aria-label={`Complete booking ${b.id}`}
                              className="rounded-lg bg-indigo-50 p-1.5 text-indigo-700 transition hover:bg-indigo-600 hover:text-white disabled:opacity-50 dark:bg-indigo-950/60 dark:text-indigo-400 dark:hover:bg-indigo-600 dark:hover:text-white"
                            >
                              <CheckCheck className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setEditingBooking(b)}
                            title="Edit / reschedule booking"
                            aria-label={`Edit booking ${b.id}`}
                            className="rounded-lg bg-slate-100 p-1.5 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(b)}
                            title="Delete booking"
                            aria-label={`Delete booking ${b.id}`}
                            className="rounded-lg bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-600 hover:text-white dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Showing {filteredAndSorted.length} of {bookings.length} total booking(s)
          </div>
        </div>
      )}

      <EditBookingModal
        isOpen={editingBooking !== undefined}
        onClose={() => setEditingBooking(undefined)}
        booking={editingBooking ?? null}
        users={users}
        onSaved={onRefresh}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Booking Record?"
        message={
          deleteTarget
            ? `Permanently delete booking #${deleteTarget.id} for ${deleteTarget.userName} (${deleteTarget.serviceName})? This action is recorded in the audit log.`
            : ''
        }
        confirmLabel="Delete Permanently"
        variant="danger"
        isBusy={Boolean(busyId)}
      />
    </div>
  );
};
