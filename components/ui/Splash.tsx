// Branded app loading splash — small pulsing logo glyph + animated
// "Comniwork" wordmark + a thin indeterminate progress bar. Used by the
// root app/loading.tsx (initial load / top-level navigations).
export function Splash() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink-50">
      <div className="flex items-center gap-2.5">
        <span className="splash-mark inline-flex">
          <svg
            width="34"
            height="34"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden
          >
            <rect width="32" height="32" rx="7" fill="#4F46E5" />
            <rect x="6.4" y="6.4" width="19.2" height="19.2" rx="2.5" fill="#fff" />
            <rect x="6.4" y="6.4" width="7.68" height="7.68" rx="1.6" fill="#4F46E5" />
            <rect
              x="17.92"
              y="17.92"
              width="7.68"
              height="7.68"
              rx="1.6"
              fill="#4F46E5"
            />
          </svg>
        </span>
        <span className="splash-word text-xl font-bold tracking-tight text-ink-900">
          Comniwork
        </span>
      </div>
      <div className="relative h-[3px] w-28 overflow-hidden rounded-full bg-ink-200 splash-bar" />
    </div>
  );
}
