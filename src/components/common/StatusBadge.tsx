import React from 'react';
import { BookingStatus, UserStatus } from '../../types';
import { cn } from '../../utils/cn';

type BadgeStatus = BookingStatus | UserStatus | 'Available' | 'Limited' | 'Booked';

const STATUS_MAP: Record<BadgeStatus, { label: string; dot: string; classes: string }> = {
  pending: {
    label: 'Pending Review',
    dot: 'bg-amber-500',
    classes:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  },
  approved: {
    label: 'Approved',
    dot: 'bg-emerald-500',
    classes:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  completed: {
    label: 'Completed',
    dot: 'bg-indigo-500',
    classes:
      'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60',
  },
  rejected: {
    label: 'Rejected',
    dot: 'bg-rose-500',
    classes:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  },
  cancelled: {
    label: 'Cancelled',
    dot: 'bg-slate-400',
    classes:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  active: {
    label: 'Active',
    dot: 'bg-emerald-500',
    classes:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  suspended: {
    label: 'Suspended',
    dot: 'bg-rose-500',
    classes:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  },
  Available: {
    label: 'Available',
    dot: 'bg-emerald-500',
    classes:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  Limited: {
    label: 'Limited Slots',
    dot: 'bg-amber-500',
    classes:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  },
  Booked: {
    label: 'Fully Booked',
    dot: 'bg-slate-400',
    classes:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
};

export const StatusBadge: React.FC<{ status: BadgeStatus; className?: string }> = ({
  status,
  className,
}) => {
  const cfg = STATUS_MAP[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        cfg.classes,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', cfg.dot)} aria-hidden="true" />
      {cfg.label}
    </span>
  );
};
