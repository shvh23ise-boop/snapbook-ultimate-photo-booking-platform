import React, { useMemo, useState } from 'react';
import { Ban, CheckCircle2, Search, Trash2, Users } from 'lucide-react';
import { Booking, UserProfile, UserStatus } from '../../types';
import { deleteClientUser, updateUserAccountStatus } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate, formatINR, getInitials } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface UsersTableProps {
  users: UserProfile[];
  bookings: Booking[];
  onRefresh: () => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({ users, bookings, onRefresh }) => {
  const { user: adminUser } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);
  const [statusFilter, setStatusFilter] = useState<UserStatus | 'all'>('all');
  const [statusTarget, setStatusTarget] = useState<UserProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [busy, setBusy] = useState(false);

  const userStatsMap = useMemo(() => {
    const map = new Map<string, { count: number; spend: number }>();
    bookings.forEach((b) => {
      const cur = map.get(b.userId) ?? { count: 0, spend: 0 };
      cur.count += 1;
      if (b.status !== 'cancelled' && b.status !== 'rejected') {
        cur.spend += b.amount;
      }
      map.set(b.userId, cur);
    });
    return map;
  }, [bookings]);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.organization.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q)
      );
    });
  }, [users, debouncedSearch, statusFilter]);

  const handleToggleStatus = async () => {
    if (!statusTarget || !adminUser) return;
    setBusy(true);
    const nextStatus: UserStatus = statusTarget.status === 'active' ? 'suspended' : 'active';
    try {
      await updateUserAccountStatus(statusTarget.id, nextStatus, adminUser);
      showToast({
        variant: nextStatus === 'active' ? 'success' : 'warning',
        title: `User ${nextStatus === 'active' ? 'reactivated' : 'suspended'}`,
        description: `${statusTarget.name} (${statusTarget.email}) is now ${nextStatus}.`,
      });
      setStatusTarget(null);
      onRefresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget || !adminUser) return;
    setBusy(true);
    try {
      await deleteClientUser(deleteTarget.id, adminUser);
      showToast({
        variant: 'info',
        title: `Removed user ${deleteTarget.name}`,
        description: 'Client account deleted and logged.',
      });
      setDeleteTarget(null);
      onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, email, organization..."
            aria-label="Search client directory"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'active', 'suspended'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                'rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition',
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No client accounts match your query"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Client</th>
                  <th className="px-4 py-3.5">Organization &amp; City</th>
                  <th className="px-4 py-3.5">Bookings</th>
                  <th className="px-4 py-3.5">Lifetime Spend</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Governance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((u) => {
                  const stats = userStatsMap.get(u.id) ?? { count: 0, spend: 0 };
                  return (
                    <tr
                      key={u.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white',
                              u.avatarColor
                            )}
                          >
                            {getInitials(u.name)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {u.organization}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{u.city}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-slate-900 tabular-nums dark:text-white">
                        {stats.count}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-slate-900 tabular-nums dark:text-white">
                        {formatINR(stats.spend)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={u.status} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setStatusTarget(u)}
                            title={u.status === 'active' ? 'Suspend account' : 'Activate account'}
                            aria-label={
                              u.status === 'active' ? `Suspend ${u.name}` : `Activate ${u.name}`
                            }
                            className={cn(
                              'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition',
                              u.status === 'active'
                                ? 'bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-600 dark:hover:text-white'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white'
                            )}
                          >
                            {u.status === 'active' ? (
                              <>
                                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                                Suspend
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Activate
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(u)}
                            aria-label={`Delete user ${u.name}`}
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
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleToggleStatus}
        title={
          statusTarget?.status === 'active' ? 'Suspend Client Account?' : 'Reactivate Client Account?'
        }
        message={
          statusTarget
            ? statusTarget.status === 'active'
              ? `Suspending ${statusTarget.name} (${statusTarget.email}) immediately blocks them from signing into the User Portal.`
              : `Restore active portal access for ${statusTarget.name} (${statusTarget.email})?`
            : ''
        }
        confirmLabel={statusTarget?.status === 'active' ? 'Suspend User' : 'Activate User'}
        variant={statusTarget?.status === 'active' ? 'danger' : 'primary'}
        isBusy={busy}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteUser}
        title="Delete Client Account?"
        message={
          deleteTarget
            ? `Permanently remove ${deleteTarget.name} (${deleteTarget.email}) from the client directory?`
            : ''
        }
        confirmLabel="Remove Account"
        variant="danger"
        isBusy={busy}
      />
    </div>
  );
};
