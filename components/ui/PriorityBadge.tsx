import { PRIO } from "@/lib/mock-data";
import type { Priority } from "@/types";

interface PriorityBadgeProps {
  priority: Priority;
  size?: "sm" | "md";
}

export function PriorityBadge({ priority, size = "sm" }: PriorityBadgeProps) {
  const p = PRIO[priority];
  const cls =
    size === "sm"
      ? "text-[10px] px-2 py-[3px] font-semibold tracking-wide"
      : "text-xs px-2.5 py-1 font-semibold tracking-wide";
  return (
    <span
      style={{ background: p.bg, color: p.fg }}
      className={`inline-flex items-center gap-1 rounded-md ${cls}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: p.dot }}
      />
      {p.label}
    </span>
  );
}
