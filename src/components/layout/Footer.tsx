import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <BrandLogo size="sm" showTagline />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Enterprise photography session scheduling, talent orchestration, and studio delivery management.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Portal Access
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
                  Role Selection Gateway
                </Link>
              </li>
              <li>
                <Link to="/user/login" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
                  Client & User Portal
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
                  Admin Command Center
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Studio Support Desk
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>+91 9686493314</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>yallalingreddy18@gmail.com</span>
              </li>
              <li className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-medium">RBAC Protected • Persistent Session Sync</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} SnapBook Studio Operations. All rights reserved.</p>
          <p>Enterprise Edition v2.0</p>
        </div>
      </div>
    </footer>
  );
};
