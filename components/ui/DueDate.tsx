import { I } from "@/components/icons";
import type { DueState } from "@/types";

const colors: Record<DueState, string> = {
  overdue: "text-rose-500 bg-rose-500/10",
  today: "text-amber-500 bg-amber-500/10",
  normal: "text-ink-500",
  done: "text-ink-400",
};

export function DueDate({ value, state }: { value: string; state: DueState }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-[2px] rounded ${
        colors[state] || colors.normal
      }`}
    >
      <I.Clock size={12} />
      {value}
    </span>
  );
}
