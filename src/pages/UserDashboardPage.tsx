import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Camera,
  CheckCircle2,
  Clock,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  MapPin,
  Sparkles,
  Star,
  UserCog,
  Wallet,
} from 'lucide-react';
import { Booking, GalleryItem } from '../types';
import { useAuth } from '../hooks/useAuth';
import { listBookingsByUser } from '../services/bookingService';
import { listGalleryForUser } from '../services/galleryService';
import { getPhotographers, getServices } from '../services/catalogService';
import { subscribeToDataChanges } from '../services/storage';
import { formatDate, formatINR } from '../utils/formatters';
import { cn } from '../utils/cn';
import { NavTabItem, PortalShell } from '../components/layout/PortalShell';
import { StatusBadge } from '../components/common/StatusBadge';
import { Skeleton, TableSkeleton } from '../components/common/Skeleton';
import { BookingModal } from '../components/user/BookingModal';
import { BookingList } from '../components/user/BookingList';
import { GalleryTab } from '../components/user/GalleryTab';
import { ProfileSettings } from '../components/user/ProfileSettings';

type UserTab = 'overview' | 'catalog' | 'bookings' | 'gallery' | 'profile';

export const UserDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const services = useMemo(() => getServices(), []);
  const photographers = useMemo(() => getPhotographers(), []);

  const [activeTab, setActiveTab] = useState<UserTab>('overview');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [preselectedPhotographerId, setPreselectedPhotographerId] = useState<string | undefined>(
    undefined
  );

  const loadWorkspaceData = useCallback(async () => {
    if (!user) return;
    try {
      const [userBookings, userGallery] = await Promise.all([
        listBookingsByUser(user.id),
        listGalleryForUser(user.id),
      ]);
      setBookings(userBookings);
      setGallery(userGallery);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadWorkspaceData();
    const unsub = subscribeToDataChanges(() => {
      void loadWorkspaceData();
    });
    return unsub;
  }, [loadWorkspaceData]);

  const metrics = useMemo(() => {
    const activeCount = bookings.filter(
      (b) => b.status === 'pending' || b.status === 'approved'
    ).length;
    const pendingCount = bookings.filter((b) => b.status === 'pending').length;
    const approvedUpcoming = bookings.filter((b) => b.status === 'approved');
    const totalSpend = bookings
      .filter((b) => b.status !== 'cancelled' && b.status !== 'rejected')
      .reduce((sum, b) => sum + b.amount, 0);

    return {
      totalBookings: bookings.length,
      activeCount,
      pendingCount,
      approvedUpcoming,
      totalSpend,
    };
  }, [bookings]);

  const openBookingWith = (serviceId?: string, photographerId?: string) => {
    setPreselectedServiceId(serviceId);
    setPreselectedPhotographerId(photographerId);
    setBookingModalOpen(true);
  };

  const navItems: NavTabItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'catalog', label: 'Services & Talent', icon: Camera },
    {
      id: 'bookings',
      label: 'My Bookings',
      icon: FolderKanban,
      badge: metrics.activeCount || undefined,
    },
    { id: 'gallery', label: 'Photo Gallery', icon: ImageIcon, badge: gallery.length || undefined },
    { id: 'profile', label: 'Profile & Settings', icon: UserCog },
  ];

  const nextUpcomingSession =
    metrics.approvedUpcoming[0] ?? bookings.find((b) => b.status === 'pending');

  return (
    <PortalShell
      portalTitle="Client Workspace"
      portalSubtitle={user?.organization || 'SnapBook Studio Member'}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as UserTab)}
      headerAction={
        <button
          type="button"
          onClick={() => openBookingWith()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Book Session</span>
          <span className="sm:hidden">Book</span>
        </button>
      }
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <TableSkeleton rows={4} />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-600 via-indigo-700 to-slate-900 p-6 text-white shadow-elevated sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    SnapBook Client Portal
                  </span>
                  <h2 className="mt-2.5 text-2xl font-bold">
                    Welcome back, {user?.name.split(' ')[0]}
                  </h2>
                  <p className="mt-1 text-sm text-indigo-100/90">
                    Manage your studio reservations, review verified photographers, and access final deliverables.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openBookingWith()}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
                  >
                    <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                    Schedule New Shoot
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Browse Packages
                  </button>
                </div>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: 'Total Bookings',
                    value: String(metrics.totalBookings),
                    sub: `${metrics.activeCount} active in pipeline`,
                    icon: FolderKanban,
                    color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
                  },
                  {
                    label: 'Approved Sessions',
                    value: String(metrics.approvedUpcoming.length),
                    sub: 'Confirmed by studio desk',
                    icon: CheckCircle2,
                    color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
                  },
                  {
                    label: 'Pending Review',
                    value: String(metrics.pendingCount),
                    sub: 'Awaiting admin confirmation',
                    icon: Clock,
                    color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
                  },
                  {
                    label: 'Studio Spend',
                    value: formatINR(metrics.totalSpend),
                    sub: `${gallery.length} gallery deliverables`,
                    icon: Wallet,
                    color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
                  },
                ].map((card) => {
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
                        <div className={cn('rounded-xl p-2', card.color)}>
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                      </div>
                      <p className="mt-3 text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                        {card.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
                    </div>
                  );
                })}
              </div>

              {/* Next Session + Quick Gallery */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Upcoming Session Spotlight
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      View all bookings
                    </button>
                  </div>

                  {nextUpcomingSession ? (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/70">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            #{nextUpcomingSession.id}
                          </span>
                          <h4 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                            {nextUpcomingSession.serviceName}
                          </h4>
                        </div>
                        <StatusBadge status={nextUpcomingSession.status} />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-indigo-500" aria-hidden="true" />
                          <span>
                            {formatDate(nextUpcomingSession.date)} at {nextUpcomingSession.time}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Camera className="h-4 w-4 text-indigo-500" aria-hidden="true" />
                          <span>Lead: {nextUpcomingSession.photographerName}</span>
                        </div>
                        <div className="flex items-center gap-2 sm:col-span-2">
                          <MapPin className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
                          <span>{nextUpcomingSession.location}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        No upcoming sessions scheduled
                      </p>
                      <button
                        type="button"
                        onClick={() => openBookingWith()}
                        className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Schedule a Session
                      </button>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Recent Gallery Proofs
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('gallery')}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Open gallery
                    </button>
                  </div>

                  {gallery.length === 0 ? (
                    <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
                      Delivered photos and studio proofs will appear here.
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {gallery.slice(0, 4).map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setActiveTab('gallery')}
                          className="group relative overflow-hidden rounded-xl border border-slate-200 text-left dark:border-slate-800"
                        >
                          <img
                            src={g.imageUrl}
                            alt={g.title}
                            className="aspect-[16/10] w-full object-cover transition group-hover:scale-105"
                          />
                          <div className="p-2">
                            <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                              {g.title}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'catalog' && (
            <div className="space-y-10">
              <section>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Photography Service Packages
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Select any package to open the interactive booking estimator.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {srv.name}
                          </h3>
                          {srv.badge && (
                            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                              {srv.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                          {srv.tagline}
                        </p>
                        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
                          {srv.description}
                        </p>
                        <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                          {srv.deliverables.map((d) => (
                            <li key={d} className="flex items-center gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                        <div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            Starting ({srv.defaultHours} hrs)
                          </span>
                          <p className="text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
                            {formatINR(srv.basePrice)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openBookingWith(srv.id)}
                          className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                        >
                          Book Package
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Verified Studio Photographers
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Book directly with a lead photographer tailored to your project type.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {photographers.map((ph) => (
                    <div
                      key={ph.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <div
                            className={cn(
                              'flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-white',
                              ph.accentColor
                            )}
                          >
                            {ph.initials}
                          </div>
                          <StatusBadge status={ph.availability} />
                        </div>

                        <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                          {ph.name}
                        </h3>
                        <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          {ph.specialty}
                        </p>

                        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                          <Star className="h-3.5 w-3.5 text-amber-500" fill="currentColor" aria-hidden="true" />
                          <span>{ph.rating.toFixed(1)}</span>
                          <span className="text-slate-400">({ph.reviewCount} reviews)</span>
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {ph.bio}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                        <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span>{ph.city}</span>
                          <span>{ph.completedShoots}+ shoots</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openBookingWith(undefined, ph.id)}
                          className="w-full rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-600 hover:text-white dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-indigo-600 dark:hover:text-white"
                        >
                          Book with {ph.name.split(' ')[0]}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'bookings' && (
            <BookingList
              bookings={bookings}
              onRefresh={() => void loadWorkspaceData()}
              onNewBooking={() => openBookingWith()}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryTab items={gallery} onRefresh={() => void loadWorkspaceData()} />
          )}

          {activeTab === 'profile' && <ProfileSettings />}
        </>
      )}

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialServiceId={preselectedServiceId}
        initialPhotographerId={preselectedPhotographerId}
        onCreated={() => {
          void loadWorkspaceData();
          setActiveTab('bookings');
        }}
      />
    </PortalShell>
  );
};
