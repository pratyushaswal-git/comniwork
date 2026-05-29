// Generic loading placeholder used by route-level loading.tsx files.
// Renders inside the dashboard chrome so the sidebar + top bar stay
// painted while the new page streams in — replaces the "frozen UI"
// wait when navigating between routes.

export function PageSkeleton({ title }: { title?: string }) {
  return (
    <main
      className="flex-1 overflow-auto animate-pulse"
      aria-label={title ? `${title} loading` : "Loading"}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-7 space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="h-3 w-24 bg-ink-200 rounded" />
          <div className="h-7 w-64 bg-ink-200 rounded" />
          <div className="h-3.5 w-80 bg-ink-100 rounded" />
        </div>

        {/* Stat row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-surface border border-ink-200"
            />
          ))}
        </div>

        {/* Two columns of cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-surface border border-ink-200"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
