/**
 * A lightweight skeleton that matches the dashboard page padding/background.
 * Used as the Suspense fallback for lazy-loaded dashboard pages to prevent the
 * white flash while chunks load.
 */
export default function PageSkeleton() {
  return (
    <div className="p-6 space-y-5 animate-pulse">
      {/* Header skeleton */}
      <div className="h-8 w-48 bg-gray-200 rounded-xl" />

      {/* Card row skeleton */}
      <div className="grid grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 h-28" />
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 h-56" />

      {/* Secondary row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 h-40" />
        <div className="bg-white rounded-2xl p-5 border border-gray-100 h-40" />
      </div>
    </div>
  );
}
