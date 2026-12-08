import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  ValidationErrors,
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequiredName,
} from '../utils/validators';
import { cn } from '../utils/cn';

interface UserAuthPageProps {
  initialMode?: 'login' | 'register';
}

export const UserAuthPage: React.FC<UserAuthPageProps> = ({ initialMode = 'login' }) => {
  const { isUser, isAdmin, loginUser, registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setErrors({});
    setFormError('');
  }, [initialMode]);

  const redirectTo =
    (location.state as { from?: string } | null)?.from &&
    (location.state as { from?: string }).from?.startsWith('/user/')
      ? (location.state as { from: string }).from
      : '/user/dashboard';

  if (isUser) {
    return <Navigate to={redirectTo} replace />;
  }

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setErrors({});
    setFormError('');
  };

  const fillDemoUser = () => {
    setMode('login');
    setEmail('aarav.mehta@snapbook.io');
    setPassword('User@123');
    setErrors({});
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const nextErrors: ValidationErrors = {
      email: validateEmail(email),
      password: validatePassword(password, 6),
    };

    if (mode === 'register') {
      nextErrors.name = validateRequiredName(name, 'Full name');
      nextErrors.phone = validatePhone(phone, false);
    }

    const hasError = Object.values(nextErrors).some(Boolean);
    setErrors(nextErrors);
    if (hasError) return;

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedIn = await loginUser(email, password);
        showToast({
          variant: 'success',
          title: `Welcome back, ${loggedIn.name}`,
          description: 'Signed in to SnapBook Client Workspace.',
        });
      } else {
        const registered = await registerUser({
          name,
          email,
          password,
          phone,
          organization,
        });
        showToast({
          variant: 'success',
          title: 'Account created successfully',
          description: `Welcome to SnapBook, ${registered.name}.`,
        });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-5xl grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Context & Demo Credentials Column */}
          <div className="lg:col-span-5 space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Role Gateway
            </Link>

            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Client &amp; User Portal
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {mode === 'login' ? 'Sign in to book & manage sessions' : 'Create your SnapBook client account'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Access verified photography specialists, transparent package pricing, real-time approval notifications, and your private proofing gallery.
              </p>
            </div>

            {isAdmin && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                You are currently signed in as an <strong>Administrator</strong>. Signing into a user account will switch your active session role to <strong>User</strong>.
              </div>
            )}

            {/* Instant Demo Credentials Card */}
            <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-soft dark:border-indigo-900/60 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Demo Client Credentials
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={fillDemoUser}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  Fill Demo User
                </button>
              </div>
              <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs font-mono text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                <p>
                  <span className="text-slate-500">Email:</span> aarav.mehta@snapbook.io
                </p>
                <p>
                  <span className="text-slate-500">Password:</span> User@123
                </p>
              </div>
              <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
                Pre-loaded with active bookings, notifications, and proofing gallery deliverables.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
              <span>
                Are you a studio administrator?{' '}
                <Link
                  to="/admin/login"
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Go to Admin Portal Login
                </Link>
              </span>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
              {/* Tabs */}
              <div
                role="tablist"
                aria-label="Authentication Mode"
                className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition',
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition',
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Create Account
                </button>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
                {mode === 'register' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="user-name"
                        className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="user-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'user-name-err' : undefined}
                        placeholder="e.g., Kabir Sharma"
                        className={cn(
                          'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition dark:bg-slate-950 dark:text-white',
                          errors.name
                            ? 'border-rose-500 focus:ring-rose-500'
                            : 'border-slate-300 dark:border-slate-700'
                        )}
                      />
                      {errors.name && (
                        <p id="user-name-err" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="user-phone"
                        className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Phone Number
                      </label>
                      <input
                        id="user-phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'user-phone-err' : undefined}
                        placeholder="+91 98765 43210"
                        className={cn(
                          'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition dark:bg-slate-950 dark:text-white',
                          errors.phone
                            ? 'border-rose-500'
                            : 'border-slate-300 dark:border-slate-700'
                        )}
                      />
                      {errors.phone && (
                        <p id="user-phone-err" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="user-email"
                    className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="user-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'user-email-err' : undefined}
                    placeholder="name@company.com"
                    className={cn(
                      'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition dark:bg-slate-950 dark:text-white',
                      errors.email
                        ? 'border-rose-500'
                        : 'border-slate-300 dark:border-slate-700'
                    )}
                  />
                  {errors.email && (
                    <p id="user-email-err" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.email}
                    </p>
                  )}
                </div>

                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="user-org"
                      className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Organization / Studio Label
                    </label>
                    <input
                      id="user-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Optional (e.g., Zenith Tech or Personal)"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="user-password"
                    className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="user-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'user-password-err' : undefined}
                      placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'}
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
                    <p id="user-password-err" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.password}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? mode === 'login'
                      ? 'Authenticating...'
                      : 'Creating Workspace...'
                    : mode === 'login'
                      ? 'Sign In to Client Workspace'
                      : 'Create Account & Continue'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
