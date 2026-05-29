// Reusable shimmer block for in-content loading states. Compose several
// to mirror the shape of the content being loaded.
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse bg-ink-200 rounded ${className}`}
    />
  );
}
