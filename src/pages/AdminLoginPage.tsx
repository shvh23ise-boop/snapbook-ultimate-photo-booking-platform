import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ValidationErrors, validatePassword } from '../utils/validators';
import { cn } from '../utils/cn';

export const AdminLoginPage: React.FC = () => {
  const { isAdmin, isUser, loginAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo =
    (location.state as { from?: string } | null)?.from &&
    (location.state as { from?: string }).from?.startsWith('/admin/')
      ? (location.state as { from: string }).from
      : '/admin/dashboard';

  if (isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  const fillDemoAdmin = () => {
    setIdentifier('admin');
    setPassword('admin123');
    setErrors({});
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedId = identifier.trim();
    const nextErrors: ValidationErrors = {
      identifier: !trimmedId ? 'Admin username or email is required.' : undefined,
      password: validatePassword(password, 6),
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const admin = await loginAdmin(trimmedId, password);
      showToast({
        variant: 'success',
        title: `Command Center Unlocked`,
        description: `Authenticated as ${admin.name} (Administrator).`,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Role Gateway
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 dark:bg-emerald-500/15">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Restricted Access
                </span>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Admin Portal Sign In
                </h1>
              </div>
            </div>

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Sign in with your administrator credentials to manage bookings, revenue metrics, and client governance.
            </p>

            {isUser && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                Active User session detected. Authenticating here elevates your session to the Admin workspace.
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-identifier"
                  className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Admin Username or Email
                </label>
                <input
                  id="admin-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  aria-invalid={Boolean(errors.identifier)}
                  aria-describedby={errors.identifier ? 'admin-id-err' : undefined}
                  placeholder="admin or admin@snapbook.io"
                  className={cn(
                    'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition dark:bg-slate-950 dark:text-white',
                    errors.identifier
                      ? 'border-rose-500'
                      : 'border-slate-300 dark:border-slate-700'
                  )}
                />
                {errors.identifier && (
                  <p id="admin-id-err" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.identifier}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'admin-pw-err' : undefined}
                    placeholder="Enter administrator password"
                    className={cn(
                      'w-full rounded-xl border bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 transition dark:bg-slate-950 dark:text-white',
                      errors.password
                        ? 'border-rose-500'
                        : 'border-slate-300 dark:border-slate-700'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="admin-pw-err" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              >
                {submitting ? 'Verifying Credentials...' : 'Sign In to Admin Command Center'}
              </button>
            </form>

            {/* Demo Admin Credentials Box */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <KeyRound className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Demo Admin Credentials
                </span>
                <button
                  type="button"
                  onClick={fillDemoAdmin}
                  className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  Fill Admin
                </button>
              </div>
              <div className="mt-2.5 space-y-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                <p>
                  Username: <span className="font-semibold text-slate-900 dark:text-slate-200">admin</span>{' '}
                  <span className="text-slate-400">(or admin@snapbook.io)</span>
                </p>
                <p>
                  Password: <span className="font-semibold text-slate-900 dark:text-slate-200">admin123</span>
                </p>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Looking for client booking access?{' '}
            <Link to="/user/login" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Switch to User Login
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};
