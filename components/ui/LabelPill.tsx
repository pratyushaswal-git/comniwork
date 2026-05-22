import { LABELS } from "@/lib/mock-data";

export function LabelPill({ id }: { id: string }) {
  const l = LABELS[id];
  if (!l) return null;
  return (
    <span
      style={{ background: l.bg, color: l.fg }}
      className="text-[10px] font-medium px-1.5 py-[2px] rounded"
    >
      {l.name}
    </span>
  );
}
