import React from 'react';
import { cn } from '../../utils/cn';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => (
  <div
    aria-hidden="true"
    className={cn('animate-pulse rounded-lg bg-slate-200/80 dark:bg-slate-800', className)}
  />
);

export const PageLoadingSkeleton: React.FC = () => (
  <div className="min-h-screen bg-slate-50 p-6 dark:bg-slate-950">
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3 p-4">
    <Skeleton className="h-9 w-full rounded-xl" />
    {Array.from({ length: rows }).map((_, idx) => (
      <Skeleton key={idx} className="h-14 w-full rounded-xl" />
    ))}
  </div>
);
