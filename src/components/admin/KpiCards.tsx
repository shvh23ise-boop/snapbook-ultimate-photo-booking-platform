import React from 'react';
import { Activity, CalendarCheck2, IndianRupee, TrendingUp, Users } from 'lucide-react';
import { Booking, UserProfile } from '../../types';
import { formatINR } from '../../utils/formatters';
import { cn } from '../../utils/cn';

interface KpiCardsProps {
  bookings: Booking[];
  users: UserProfile[];
}

export const KpiCards: React.FC<KpiCardsProps> = ({ bookings, users }) => {
  const activeUsers = users.filter((u) => u.status === 'active').length;
  const activeBookings = bookings.filter(
    (b) => b.status === 'pending' || b.status === 'approved'
  );
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  const confirmedBookings = bookings.filter(
    (b) => b.status === 'approved' || b.status === 'completed'
  );
  const confirmedRevenue = confirmedBookings.reduce((sum, b) => sum + b.amount, 0);

  const billableBookings = bookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'rejected'
  );
  const avgBookingValue =
    billableBookings.length > 0
      ? Math.round(
          billableBookings.reduce((sum, b) => sum + b.amount, 0) / billableBookings.length
        )
      : 0;

  const cards = [
    {
      label: 'Total Client Accounts',
      value: String(users.length),
      meta: `${activeUsers} active • ${users.length - activeUsers} suspended`,
      badge: 'Verified',
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    },
    {
      label: 'Active Bookings',
      value: String(activeBookings.length),
      meta: `${pendingCount} awaiting approval`,
      badge: pendingCount > 0 ? 'Action Needed' : 'All Clear',
      icon: CalendarCheck2,
      accent: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    },
    {
      label: 'Confirmed Revenue',
      value: formatINR(confirmedRevenue),
      meta: `Across ${confirmedBookings.length} confirmed shoots`,
      badge: 'Real-Time',
      icon: IndianRupee,
      accent: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      label: 'Avg. Booking Value',
      value: formatINR(avgBookingValue),
      meta: `${billableBookings.length} billable bookings total`,
      badge: 'Studio KPI',
      icon: TrendingUp,
      accent: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <div className={cn('rounded-xl p-2', card.accent)}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
              {card.value}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">{card.meta}</span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <Activity className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                {card.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
