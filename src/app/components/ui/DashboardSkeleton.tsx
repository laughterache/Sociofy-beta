// ═══════════════════════════════════════════════════════════
// DashboardSkeleton — Full-page skeleton for dashboard routes
// Brutalist card placeholders matching the dashboard layout
// ═══════════════════════════════════════════════════════════

import { cn } from "./utils";

export function DashboardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("p-6 space-y-6 animate-pulse", className)}>
      {/* Page header skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-8 w-56 bg-gray-200 rounded-xl" />
        <div className="h-10 w-32 bg-gray-200 rounded-xl" />
      </div>

      {/* Metric cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-5 border-2 border-gray-100 h-32"
          >
            <div className="h-4 w-24 bg-gray-200 rounded mb-3" />
            <div className="h-8 w-20 bg-gray-300 rounded mb-2" />
            <div className="h-4 w-16 bg-gray-100 rounded" />
          </div>
        ))}
      </div>

      {/* Main content area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart area */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border-2 border-gray-100 h-72">
          <div className="h-5 w-32 bg-gray-200 rounded mb-4" />
          <div className="h-52 w-full bg-gray-100 rounded-xl" />
        </div>

        {/* Side panel */}
        <div className="bg-white rounded-2xl p-5 border-2 border-gray-100 h-72">
          <div className="h-5 w-28 bg-gray-200 rounded mb-4" />
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gray-200 rounded-full" />
                <div className="flex-1 space-y-1">
                  <div className="h-3 w-24 bg-gray-200 rounded" />
                  <div className="h-3 w-16 bg-gray-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border-2 border-gray-100 h-48">
          <div className="h-5 w-36 bg-gray-200 rounded mb-4" />
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-10 w-full bg-gray-100 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border-2 border-gray-100 h-48">
          <div className="h-5 w-36 bg-gray-200 rounded mb-4" />
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-10 w-full bg-gray-100 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl p-5 border-2 border-gray-100 h-40 animate-pulse"
        >
          <div className="h-5 w-24 bg-gray-200 rounded mb-3" />
          <div className="h-4 w-full bg-gray-100 rounded mb-2" />
          <div className="h-4 w-3/4 bg-gray-100 rounded" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-2xl border-2 border-gray-100 overflow-hidden animate-pulse">
      {/* Header */}
      <div className="h-12 bg-gray-50 border-b-2 border-gray-100 flex items-center px-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-4 bg-gray-200 rounded flex-1 mx-2" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-14 border-b border-gray-50 flex items-center px-4"
        >
          {[0, 1, 2, 3].map((j) => (
            <div key={j} className="h-3 bg-gray-100 rounded flex-1 mx-2" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-5 w-32 bg-gray-200 rounded" />
      <div className="h-12 w-full bg-gray-100 rounded-xl" />
      <div className="h-5 w-40 bg-gray-200 rounded" />
      <div className="h-32 w-full bg-gray-100 rounded-xl" />
      <div className="h-5 w-24 bg-gray-200 rounded" />
      <div className="h-12 w-full bg-gray-100 rounded-xl" />
      <div className="h-12 w-32 bg-gray-200 rounded-xl ml-auto" />
    </div>
  );
}
