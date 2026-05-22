import { TEAM_MAP } from "@/lib/mock-data";
import type { TeamMember } from "@/types";

interface AvatarProps {
  member: string | TeamMember;
  size?: number;
  ring?: boolean;
  className?: string;
}

export function Avatar({
  member,
  size = 28,
  ring = false,
  className = "",
}: AvatarProps) {
  const m = typeof member === "string" ? TEAM_MAP[member] : member;
  if (!m) return null;
  const fs = Math.round(size * 0.42);
  return (
    <div
      title={m.name}
      style={{
        width: size,
        height: size,
        background: m.color,
        fontSize: fs,
        boxShadow: ring ? "0 0 0 2px #fff" : undefined,
      }}
      className={`inline-flex items-center justify-center rounded-full text-white font-semibold ${className}`}
    >
      {m.name[0]}
    </div>
  );
}

interface AvatarStackProps {
  ids: string[];
  size?: number;
  max?: number;
}

export function AvatarStack({ ids, size = 24, max = 4 }: AvatarStackProps) {
  const visible = ids.slice(0, max);
  const overflow = ids.length - visible.length;
  return (
    <div className="flex items-center">
      {visible.map((id, i) => (
        <div key={id} style={{ marginLeft: i === 0 ? 0 : -8, zIndex: 10 - i }}>
          <Avatar member={id} size={size} ring />
        </div>
      ))}
      {overflow > 0 && (
        <div
          style={{
            marginLeft: -8,
            width: size,
            height: size,
            fontSize: Math.round(size * 0.4),
          }}
          className="rounded-full bg-ink-200 text-ink-700 font-semibold inline-flex items-center justify-center ring-2 ring-white"
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
