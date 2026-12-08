import React from 'react';
import { cn } from '../../utils/cn';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
  className,
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'relative flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-emerald-500 p-1.5 shadow-sm',
          iconSize
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-full w-full text-white"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M12 3.75L14.8 9.2M20.25 12L14.8 14.8M12 20.25L9.2 14.8M3.75 12L9.2 9.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="2.25" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span className={cn('font-bold tracking-tight text-slate-900 dark:text-white', titleSize)}>
            Snap<span className="text-indigo-600 dark:text-indigo-400">Book</span>
          </span>
          <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            Studio
          </span>
        </div>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Enterprise Booking Suite
          </span>
        )}
      </div>
    </div>
  );
};
