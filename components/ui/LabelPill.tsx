import { LABELS } from "@/lib/mock-data";

interface LabelPillProps {
  // Either a mock label key (looked up in LABELS), or a real label object.
  id?: string;
  label?: { name: string; color: string };
}

export function LabelPill({ id, label }: LabelPillProps) {
  if (label) {
    // Real label from the database — derive a soft background from its colour.
    return (
      <span
        style={{ background: `${label.color}1F`, color: label.color }}
        className="text-[10px] font-medium px-1.5 py-[2px] rounded"
      >
        {label.name}
      </span>
    );
  }
  if (id && LABELS[id]) {
    const l = LABELS[id];
    return (
      <span
        style={{ background: l.bg, color: l.fg }}
        className="text-[10px] font-medium px-1.5 py-[2px] rounded"
      >
        {l.name}
      </span>
    );
  }
  return null;
}
