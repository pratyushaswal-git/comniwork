import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string;
  accent?: string;
  tint?: string;
  icon: ReactNode;
}

export function StatCard({ label, value, accent, tint, icon }: StatCardProps) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        tint || "bg-surface border-ink-200"
      } shadow-card`}
    >
      <div className="flex items-start justify-between">
        <div className="text-xs font-semibold uppercase tracking-wider text-ink-500">
          {label}
        </div>
        {icon}
      </div>
      <div
        className={`text-[32px] font-bold leading-none mt-3 tracking-tight ${
          accent || "text-ink-900"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
