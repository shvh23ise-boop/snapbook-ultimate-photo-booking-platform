import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, User } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { useAuth } from '../../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 glass-panel dark:border-slate-800/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="rounded-lg focus-visible:outline-none" aria-label="SnapBook Home">
          <BrandLogo showTagline />
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-7 md:flex">
          <a
            href="/#portals"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
          >
            Portals
          </a>
          <a
            href="/#capabilities"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
          >
            Studio Capabilities
          </a>
          <a
            href="/#security"
            className="text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
          >
            Security & RBAC
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {isAuthenticated && user ? (
            <Link
              to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <span>{user.role === 'admin' ? 'Admin Console' : 'My Workspace'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                to="/user/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span className="hidden sm:inline">User Login</span>
                <span className="sm:hidden">User</span>
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400 dark:text-emerald-200" aria-hidden="true" />
                <span className="hidden sm:inline">Admin Portal</span>
                <span className="sm:hidden">Admin</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
