import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  Camera,
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { getPhotographers, getServices } from '../services/catalogService';
import { formatINR } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';

export const LandingPage: React.FC = () => {
  const { isUser, isAdmin } = useAuth();
  const services = getServices();
  const photographers = getPhotographers();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[420px] bg-gradient-to-b from-indigo-50/80 via-slate-50/40 to-transparent dark:from-indigo-950/35 dark:via-slate-950/20"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  SnapBook Enterprise v2.0
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  RBAC Secured Portal Gateway
                </span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12] dark:text-white">
                Enterprise Studio &amp; Photography{' '}
                <span className="bg-gradient-to-r from-indigo-600 to-emerald-500 bg-clip-text text-transparent">
                  Booking Platform
                </span>
              </h1>

              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Select your role workspace to begin. Clients book verified creative talent and manage proofing galleries, while administrators oversee studio revenue analytics, approval pipelines, and user governance.
              </p>

              {/* Compliance / Security Trust Strip */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Role-Isolated Route Guards
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  Real-Time Cross-Portal Sync
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileCheck2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Immutable Audit Trail
                </span>
              </div>
            </div>

            {/* Dual Role Gateway Cards */}
            <div
              id="portals"
              className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2"
            >
              {/* User Portal Card */}
              <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                      <Camera className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                      Client Workspace
                    </span>
                  </div>

                  <h2 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
                    User Portal
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Explore curated photography packages, book verified studio specialists, track session approvals in real time, and manage high-resolution deliverables.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                      <span>6 studio packages with transparent ₹ hourly pricing</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                      <span>Booking status updates, rescheduling &amp; photo gallery</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                      <span>Instant self-registration or demo client sign-in</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
                  <Link
                    to={isUser ? '/user/dashboard' : '/user/login'}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <span>{isUser ? 'Open User Dashboard' : 'Enter User Portal'}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                  {!isUser && (
                    <Link
                      to="/user/register"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Register
                    </Link>
                  )}
                </div>
              </div>

              {/* Admin Portal Card */}
              <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-900 p-7 text-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-emerald-500/60 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900/95">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                      <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                      Executive Governance
                    </span>
                  </div>

                  <h2 className="mt-5 text-2xl font-bold text-white">Admin Portal</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Centralized command center for studio directors. Monitor ₹ revenue KPIs, review analytics charts, govern client accounts, and execute booking CRUD approvals.
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>Interactive revenue, service mix &amp; status charts</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>Searchable, sortable bookings table with CSV export</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      <span>Full audit log feed &amp; user account status controls</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-800 flex items-center gap-3">
                  <Link
                    to={isAdmin ? '/admin/dashboard' : '/admin/login'}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
                  >
                    <span>{isAdmin ? 'Open Command Center' : 'Enter Admin Portal'}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Key Platform Metrics */}
            <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Studio Packages', value: `${services.length} Categories` },
                { label: 'Verified Specialists', value: `${photographers.length} Photographers` },
                { label: 'Turnaround SLA', value: '3–7 Business Days' },
                { label: 'Data Isolation', value: 'Strict RBAC' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-center dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <p className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Studio Capabilities & Catalog Preview */}
        <section id="capabilities" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Service Catalog
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Curated Photography &amp; Production Suites
              </h2>
            </div>
            <Link
              to="/user/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Sign in to book a session
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {srv.name}
                    </h3>
                    {srv.badge && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                        {srv.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {srv.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Starting at</span>
                    <p className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                      {formatINR(srv.basePrice)}
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {srv.turnaroundDays}-day delivery
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Security & Architecture Highlights */}
        <section
          id="security"
          className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Enterprise Architecture
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Built for Governance, Clarity &amp; Zero-Friction Operations
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  icon: UserCheck,
                  title: 'Strict Role-Based Access Control',
                  body: 'Dedicated route guards prevent unauthenticated navigation or cross-role leakage between /user/* and /admin/* workspaces.',
                },
                {
                  icon: CalendarCheck2,
                  title: 'Synchronized Booking Lifecycle',
                  body: 'Submissions in the Client Workspace trigger instant admin notifications, audit entries, and approval state synchronization.',
                },
                {
                  icon: BarChart3,
                  title: 'Executive Telemetry & Audit Trail',
                  body: 'Track confirmed ₹ revenue, service demand breakdowns, and user account status with downloadable CSV reports.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-6 dark:border-indigo-900/60 dark:bg-indigo-950/30">
              <div className="flex items-center gap-3.5">
                <Users className="h-8 w-8 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Ready to explore with instant demo credentials?
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Both login portals feature one-click demo credential autofill for immediate verification.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/user/login"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Try User Portal
                </Link>
                <Link
                  to="/admin/login"
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Try Admin Portal
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
