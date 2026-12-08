import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, MapPin, Phone, Save, Shield, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { updateUserProfile } from '../../services/userService';
import { formatDate, getInitials } from '../../utils/formatters';
import {
  ValidationErrors,
  validatePhone,
  validateRequiredName,
  validateSafeImageUrl,
} from '../../utils/validators';
import { cn } from '../../utils/cn';
import { StatusBadge } from '../common/StatusBadge';

export const ProfileSettings: React.FC = () => {
  const { user, setUserProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [city, setCity] = useState(user?.city || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone);
    setOrganization(user.organization);
    setCity(user.city);
    setAvatarUrl(user.avatarUrl || '');
    setAvatarFailed(false);
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: ValidationErrors = {
      name: validateRequiredName(name, 'Full name'),
      phone: validatePhone(phone, false),
      avatarUrl: validateSafeImageUrl(avatarUrl),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSaving(true);
    try {
      const updated = await updateUserProfile(
        user.id,
        {
          name,
          phone,
          organization: organization || 'Personal Client',
          city: city || 'Bengaluru',
          avatarUrl,
        },
        user
      );
      setUserProfile(updated);
      showToast({
        variant: 'success',
        title: 'Profile updated',
        description: 'Changes have been synchronized across your workspace and studio records.',
      });
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Failed to update profile',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Summary Card */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col items-center text-center">
            {avatarUrl && !avatarFailed ? (
              <img
                src={avatarUrl}
                alt={user.name}
                onError={() => setAvatarFailed(true)}
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-indigo-500/30"
              />
            ) : (
              <div
                className={cn(
                  'flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-sm',
                  user.avatarColor
                )}
              >
                {getInitials(user.name)}
              </div>
            )}

            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{user.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>

            <div className="mt-3 flex items-center gap-2">
              <StatusBadge status={user.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Shield className="h-3 w-3" aria-hidden="true" />
                Client Role
              </span>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-xs dark:border-slate-800">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Account ID</dt>
              <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {user.id}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Organization</dt>
              <dd className="font-semibold text-slate-800 dark:text-slate-200">
                {user.organization || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Member Since</dt>
              <dd className="font-semibold text-slate-800 dark:text-slate-200">
                {formatDate(user.createdAt)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Persistent Profile Sync Active
          </div>
          <p className="mt-1 leading-relaxed opacity-90">
            Unlike the legacy prototype, edits made here persist cleanly across bookings, audit logs, and admin directories.
          </p>
        </div>
      </div>

      {/* Edit Form */}
      <div className="lg:col-span-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Account Information &amp; Contact Preferences
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Keep your studio contact details current for photographer coordination and invoice delivery.
          </p>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    className={cn(
                      'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 dark:bg-slate-950 dark:text-white',
                      errors.name ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                    )}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Phone Number
                </label>
                <div className="relative mt-1.5">
                  <Phone
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    placeholder="+91 98450 22190"
                    className={cn(
                      'w-full rounded-xl border bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 dark:bg-slate-950 dark:text-white',
                      errors.phone ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                    )}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-org"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Organization / Team
                </label>
                <div className="relative mt-1.5">
                  <Building2
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-city"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Primary City
                </label>
                <div className="relative mt-1.5">
                  <MapPin
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="profile-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-avatar"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Custom Avatar Image URL (Optional)
              </label>
              <input
                id="profile-avatar"
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setAvatarFailed(false);
                }}
                aria-invalid={Boolean(errors.avatarUrl)}
                placeholder="https://example.com/avatar.jpg (leave blank for initials badge)"
                className={cn(
                  'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:bg-slate-950 dark:text-white',
                  errors.avatarUrl ? 'border-rose-500' : 'border-slate-300 dark:border-slate-700'
                )}
              />
              {errors.avatarUrl && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.avatarUrl}
                </p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
