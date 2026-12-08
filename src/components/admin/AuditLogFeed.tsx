import React, { useMemo, useState } from 'react';
import { History, Search, ShieldAlert, UserCheck } from 'lucide-react';
import { AuditLogEntry } from '../../types';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDateTime, formatRelativeTime } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import { EmptyState } from '../common/EmptyState';

interface AuditLogFeedProps {
  logs: AuditLogEntry[];
  compact?: boolean;
}

const TARGET_TYPES: Array<{ id: AuditLogEntry['targetType'] | 'all'; label: string }> = [
  { id: 'all', label: 'All Events' },
  { id: 'booking', label: 'Bookings' },
  { id: 'auth', label: 'Auth & RBAC' },
  { id: 'user', label: 'User Governance' },
  { id: 'profile', label: 'Profiles' },
  { id: 'gallery', label: 'Gallery' },
];

export const AuditLogFeed: React.FC<AuditLogFeedProps> = ({ logs, compact = false }) => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 160);
  const [typeFilter, setTypeFilter] = useState<AuditLogEntry['targetType'] | 'all'>('all');

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return logs.filter((entry) => {
      if (typeFilter !== 'all' && entry.targetType !== typeFilter) return false;
      if (!q) return true;
      return (
        entry.actorName.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.targetId.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q)
      );
    });
  }, [logs, debouncedSearch, typeFilter]);

  const visibleLogs = compact ? filtered.slice(0, 6) : filtered;

  return (
    <div className="space-y-4">
      {!compact && (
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
              placeholder="Search actor, action, ID..."
              aria-label="Search audit logs"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TARGET_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className={cn(
                  'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
                  typeFilter === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {visibleLogs.length === 0 ? (
        <EmptyState
          icon={History}
          title="No audit events recorded"
          description="Security, booking, and governance events will appear here."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-soft divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
          {visibleLogs.map((entry) => {
            const isDenied = entry.action === 'AUTH_DENIED' || entry.action === 'BOOKING_DELETED';
            return (
              <div
                key={entry.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                      isDenied
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                        : entry.actorRole === 'admin'
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                          : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                    )}
                  >
                    {isDenied ? (
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-800 dark:text-slate-200">
                        {entry.action}
                      </span>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {entry.actorRole}
                      </span>
                      <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                        {entry.targetId}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-semibold">{entry.actorName}:</span> {entry.summary}
                    </p>
                  </div>
                </div>
                <div
                  title={formatDateTime(entry.timestamp)}
                  className="shrink-0 text-[11px] text-slate-400 sm:text-right dark:text-slate-500"
                >
                  {formatRelativeTime(entry.timestamp)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
