import React from 'react';

/**
 * Reusable skeleton loading placeholders for smooth perceived performance.
 */
export const SkeletonCard: React.FC<{
  className?: string;
  lines?: number;
  hasImage?: boolean;
}> = ({ className = '', lines = 3, hasImage = true }) => (
  <div className={`rounded-2xl border border-pink-100 bg-white overflow-hidden ${className}`}>
    {hasImage && (
      <div className="aspect-4/3 w-full bg-gradient-to-r from-pink-100 via-rose-50 to-amber-100 animate-pulse" />
    )}
    <div className="p-4 space-y-3">
      <div className="h-5 w-1/3 bg-pink-100 rounded animate-pulse" />
      <div className="h-7 w-1/2 bg-pink-100 rounded animate-pulse" />
      {Array.from({ length: Math.max(1, lines - 2) }).map((_, i) => (
        <div key={i} className="h-4 w-full bg-pink-100 rounded animate-pulse" />
      ))}
    </div>
  </div>
);

export const SkeletonRow: React.FC<{
  className?: string;
  cols?: number;
  height?: string;
}> = ({ className = '', cols = 1, height = 'h-20' }) => (
  <div className={`grid gap-4 ${className} ${cols === 2 ? 'sm:grid-cols-2' : cols === 3 ? 'sm:grid-cols-3' : ''}`}>
    {Array.from({ length: cols }).map((_, i) => (
      <div key={i} className={`${height} bg-pink-100 rounded-xl animate-pulse`} />
    ))}
  </div>
);

export const SkeletonList: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 5, className = '' }) => (
  <div className={`space-y-3 ${className}`}>
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="flex items-center gap-3 rounded-xl border border-pink-100 bg-white p-3 animate-pulse"
      >
        <div className="h-12 w-16 shrink-0 rounded-lg bg-pink-100" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-1/3 bg-pink-100 rounded" />
          <div className="h-4 w-1/2 bg-pink-100 rounded" />
          <div className="h-3 w-1/4 bg-pink-100 rounded" />
        </div>
      </div>
    ))}
  </div>
);

export const SkeletonGrid: React.FC<{
  count?: number;
  className?: string;
}> = ({ count = 6, className = '' }) => (
  <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} lines={2} />
    ))}
  </div>
);

/**
 * Shimmering text skeleton for headings
 */
export const SkeletonText: React.FC<{
  lines?: number;
  className?: string;
}> = ({ lines = 1, className = '' }) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, i) => (
      <div
        key={i}
        className="h-6 w-full max-w-xs bg-gradient-to-r from-pink-100 via-rose-50 to-pink-100 rounded animate-pulse bg-[length:200%_100%]"
        style={{ animation: 'shimmer 1.5s ease-in-out infinite' }}
      />
    ))}
  </div>
);

/**
 * Full page skeleton for trip planner
 */
export const PlannerSkeleton: React.FC = () => (
  <div className="animate-panel-enter space-y-6">
    {/* Destination selector skeleton */}
    <div className="rounded-3xl border border-pink-200/80 bg-white p-4 shadow-sm">
      <SkeletonRow cols={3} height="h-16" />
    </div>

    {/* Hero skeleton */}
    <div className="relative overflow-hidden rounded-3xl border border-pink-200/80 bg-plum-950 aspect-video" />

    {/* Main grid skeleton */}
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left panels */}
      <div className="space-y-5 lg:col-span-8">
        {/* Tabs skeleton */}
        <div className="flex gap-2 overflow-x-auto border-b border-rose-200/70 pb-2">
          <SkeletonRow cols={5} height="h-10" />
        </div>

        {/* Panel content skeleton */}
        <SkeletonList count={4} />
      </div>

      {/* Right summary cart skeleton */}
      <div className="lg:col-span-4">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} hasImage={false} />
        <SkeletonCard lines={2} hasImage={false} />
      </div>
    </div>
  </div>
);
