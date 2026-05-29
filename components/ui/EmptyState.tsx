import type { ReactNode } from "react";

// Consistent empty-state card: icon chip + title + description + optional
// action (e.g. a CTA button). Mirrors the surface/border/shadow used across
// the app so every empty screen reads the same.
export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-surface border border-ink-200 rounded-xl shadow-card p-10 text-center ${className}`}
    >
      {icon && (
        <div className="w-12 h-12 rounded-full bg-ink-100 inline-flex items-center justify-center text-ink-400 mb-3">
          {icon}
        </div>
      )}
      <h2 className="text-base font-semibold text-ink-900">{title}</h2>
      {description && (
        <p className="text-sm text-ink-500 mt-1 max-w-sm mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
