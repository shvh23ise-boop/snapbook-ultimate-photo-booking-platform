import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Booking } from '../../types';
import { getServices } from '../../services/catalogService';
import { useTheme } from '../../hooks/useTheme';
import { formatINR } from '../../utils/formatters';

interface AnalyticsChartsProps {
  bookings: Booking[];
}

const STATUS_COLORS: Record<string, string> = {
  approved: '#10B981',
  pending: '#F59E0B',
  completed: '#4F46E5',
  rejected: '#E11D48',
  cancelled: '#64748B',
};

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ bookings }) => {
  const { isDark } = useTheme();
  const services = useMemo(() => getServices(), []);

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const axisTickColor = isDark ? '#94A3B8' : '#64748B';

  const serviceBreakdown = useMemo(() => {
    return services.map((srv) => {
      const matching = bookings.filter((b) => b.serviceId === srv.id || b.serviceName === srv.name);
      const revenue = matching
        .filter((b) => b.status !== 'cancelled' && b.status !== 'rejected')
        .reduce((sum, b) => sum + b.amount, 0);
      return {
        name: srv.name.replace(' Photography', '').replace(' Sessions', '').replace(' Shoots', ''),
        fullName: srv.name,
        bookings: matching.length,
        revenue,
      };
    });
  }, [bookings, services]);

  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {
      approved: 0,
      pending: 0,
      completed: 0,
      cancelled: 0,
      rejected: 0,
    };
    bookings.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([status, value]) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        status,
        value,
      }));
  }, [bookings]);

  const monthlyTrend = useMemo(() => {
    const map = new Map<string, { month: string; sortKey: string; revenue: number; count: number }>();
    bookings.forEach((b) => {
      const d = new Date(b.date.includes('T') ? b.date : `${b.date}T00:00:00`);
      if (Number.isNaN(d.getTime())) return;
      const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = new Intl.DateTimeFormat('en-IN', { month: 'short', year: '2-digit' }).format(d);
      const existing = map.get(sortKey) ?? { month: label, sortKey, revenue: 0, count: 0 };
      const billable = b.status !== 'cancelled' && b.status !== 'rejected' ? b.amount : 0;
      existing.revenue += billable;
      existing.count += 1;
      map.set(sortKey, existing);
    });
    return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [bookings]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Bookings & Revenue by Service */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Bookings &amp; Pipeline by Service
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Volume and revenue across photography categories
            </p>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={serviceBreakdown} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: axisTickColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                allowDecimals={false}
                tick={{ fill: axisTickColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                hide
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(79,70,229,0.06)' }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const row = payload[0]?.payload as {
                    fullName: string;
                    bookings: number;
                    revenue: number;
                  };
                  return (
                    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-elevated dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-bold text-slate-900 dark:text-white">{row.fullName}</p>
                      <p className="mt-1 text-indigo-600 dark:text-indigo-400">
                        Bookings: <span className="font-semibold tabular-nums">{row.bookings}</span>
                      </p>
                      <p className="text-emerald-600 dark:text-emerald-400">
                        Pipeline: <span className="font-semibold tabular-nums">{formatINR(row.revenue)}</span>
                      </p>
                    </div>
                  );
                }}
              />
              <Bar
                yAxisId="left"
                dataKey="bookings"
                name="bookings"
                fill="#4F46E5"
                radius={[6, 6, 0, 0]}
                maxBarSize={38}
              />
              <Bar
                yAxisId="right"
                dataKey="revenue"
                name="revenue"
                fill="#10B981"
                radius={[6, 6, 0, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status Distribution Donut */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Booking Pipeline Status
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time distribution across approval lifecycle
          </p>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusDistribution}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={82}
                paddingAngle={3}
              >
                {statusDistribution.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={STATUS_COLORS[entry.status] || '#6366F1'}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2">
          {statusDistribution.map((item) => (
            <div key={item.status} className="flex items-center gap-1.5 text-xs">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[item.status] || '#6366F1' }}
              />
              <span className="text-slate-600 dark:text-slate-300">{item.name}:</span>
              <span className="font-bold text-slate-900 tabular-nums dark:text-white">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Revenue Timeline Area Chart */}
      <div className="lg:col-span-12 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Monthly Revenue Trajectory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Scheduled and completed session revenue grouped by shoot month
          </p>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrend} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: axisTickColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisTickColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: isDark ? '#F8FAFC' : '#0F172A',
                }}
                formatter={(value) => [formatINR(Number(value)), 'Revenue']}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#10B981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#revenueGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
