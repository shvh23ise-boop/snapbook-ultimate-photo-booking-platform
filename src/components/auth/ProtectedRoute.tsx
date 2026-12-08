import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowRight, Lock } from 'lucide-react';
import { Role } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { PageLoadingSkeleton } from '../common/Skeleton';

interface ProtectedRouteProps {
  allowedRole: Role;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRole, children }) => {
  const { isLoading, isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoadingSkeleton />;
  }

  if (!isAuthenticated || !user) {
    const targetLogin = allowedRole === 'admin' ? '/admin/login' : '/user/login';
    return <Navigate to={targetLogin} replace state={{ from: location.pathname }} />;
  }

  if (user.role !== allowedRole) {
    const ownPortal = user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard';
    const requiredLogin = allowedRole === 'admin' ? '/admin/login' : '/user/login';

    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-elevated text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            RBAC Security Guard (403)
          </span>
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Restricted Portal Area
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            You are currently signed in as <strong className="text-slate-900 dark:text-slate-200">{user.name}</strong> ({user.role} role). Accessing the{' '}
            <span className="font-semibold capitalize">{allowedRole}</span> workspace requires{' '}
            <span className="font-semibold">{allowedRole}</span> authorization.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              to={ownPortal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Return to My Dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => {
                void logout();
              }}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Sign Out & Switch to {allowedRole === 'admin' ? 'Admin' : 'User'} Login
            </button>
            <Link
              to={requiredLogin}
              className="text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              Go to {allowedRole === 'admin' ? 'Admin' : 'User'} Sign-In Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
