import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck2,
  Check,
  History,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { AuditLogEntry, Booking, UserProfile } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { listAllBookings, updateBooking } from '../services/bookingService';
import { listClientUsers } from '../services/userService';
import { listAuditLogs } from '../services/auditService';
import { resetAllDemoData, subscribeToDataChanges } from '../services/storage';
import { formatDate, formatINR } from '../utils/formatters';
import { NavTabItem, PortalShell } from '../components/layout/PortalShell';
import { Skeleton, TableSkeleton } from '../components/common/Skeleton';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { KpiCards } from '../components/admin/KpiCards';
import { AnalyticsCharts } from '../components/admin/AnalyticsCharts';
import { BookingsTable } from '../components/admin/BookingsTable';
import { UsersTable } from '../components/admin/UsersTable';
import { AuditLogFeed } from '../components/admin/AuditLogFeed';

type AdminTab = 'overview' | 'bookings' | 'users' | 'audit';

export const AdminDashboardPage: React.FC = () => {
  const { user: adminUser } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const loadAdminData = useCallback(async () => {
    try {
      const [allBookings, allUsers, logs] = await Promise.all([
        listAllBookings(),
        listClientUsers(),
        listAuditLogs(),
      ]);
      setBookings(allBookings);
      setUsers(allUsers);
      setAuditLogs(logs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdminData();
    const unsub = subscribeToDataChanges(() => {
      void loadAdminData();
    });
    return unsub;
  }, [loadAdminData]);

  const pendingBookings = useMemo(
    () => bookings.filter((b) => b.status === 'pending'),
    [bookings]
  );

  const handleQuickDecision = async (booking: Booking, status: 'approved' | 'rejected') => {
    if (!adminUser) return;
    await updateBooking(booking.id, { status }, adminUser);
    showToast({
      variant: status === 'approved' ? 'success' : 'warning',
      title: `Booking #${booking.id} ${status}`,
      description: `${booking.userName} has been notified.`,
    });
    void loadAdminData();
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    setResetDialogOpen(false);
    showToast({
      variant: 'info',
      title: 'Demo dataset restored',
      description: 'All bookings, users, gallery proofs, and audit logs reset to defaults.',
    });
    void loadAdminData();
  };

  const navItems: NavTabItem[] = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    {
      id: 'bookings',
      label: 'Bookings CRUD',
      icon: CalendarCheck2,
      badge: pendingBookings.length || undefined,
    },
    { id: 'users', label: 'Client Directory', icon: Users, badge: users.length || undefined },
    { id: 'audit', label: 'Audit Log', icon: History },
  ];

  return (
    <PortalShell
      portalTitle="Admin Command Center"
      portalSubtitle="Studio Operations & Governance"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as AdminTab)}
      headerAction={
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Admin RBAC Active
        </span>
      }
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
          <TableSkeleton rows={4} />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <KpiCards bookings={bookings} users={users} />

              <AnalyticsCharts bookings={bookings} />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Pending Approvals Quick Queue */}
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Pending Approvals Queue ({pendingBookings.length})
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Approve or decline incoming client requests directly
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Open full table
                    </button>
                  </div>

                  {pendingBookings.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      All booking requests have been reviewed.
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {pendingBookings.slice(0, 5).map((b) => (
                        <div
                          key={b.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                #{b.id}
                              </span>
                              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                {b.userName}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                              {b.serviceName} • {formatDate(b.date)} ({b.hours} hrs) •{' '}
                              <strong className="text-slate-900 dark:text-slate-200">
                                {formatINR(b.amount)}
                              </strong>
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleQuickDecision(b, 'approved')}
                              aria-label={`Approve booking ${b.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleQuickDecision(b, 'rejected')}
                              aria-label={`Reject booking ${b.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Activity Preview */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Recent System Activity
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Latest authentication, booking, and governance events
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('audit')}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      View full log
                    </button>
                  </div>
                  <AuditLogFeed logs={auditLogs} compact />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <BookingsTable
              bookings={bookings}
              users={users}
              onRefresh={() => void loadAdminData()}
            />
          )}

          {activeTab === 'users' && (
            <UsersTable
              users={users}
              bookings={bookings}
              onRefresh={() => void loadAdminData()}
            />
          )}

          {activeTab === 'audit' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Security &amp; Operations Audit Trail
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Every RBAC login, booking mutation, and account state change is recorded here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setResetDialogOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset Demo Data
                </button>
              </div>
              <AuditLogFeed logs={auditLogs} />
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        onConfirm={handleResetDemo}
        title="Restore Initial Demo Dataset?"
        message="This resets seeded users, bookings, gallery deliverables, notifications, and audit logs to their original starter state while keeping your active session intact."
        confirmLabel="Restore Demo Data"
        variant="primary"
      />
    </PortalShell>
  );
};
