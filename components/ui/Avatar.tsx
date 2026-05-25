import { TEAM_MAP } from "@/lib/mock-data";

// Anything Avatar can render. Either a mock team-member id, or any object
// with a name + color (UserLite from the data layer, TeamMember from mock).
export type AvatarMember =
  | string
  | { id?: string; name: string; color: string };

interface AvatarProps {
  member: AvatarMember;
  size?: number;
  ring?: boolean;
  className?: string;
}

function resolve(member: AvatarMember) {
  if (typeof member === "string") return TEAM_MAP[member] ?? null;
  return member;
}

export function Avatar({
  member,
  size = 28,
  ring = false,
  className = "",
}: AvatarProps) {
  const m = resolve(member);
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
  members: AvatarMember[];
  size?: number;
  max?: number;
}

export function AvatarStack({ members, size = 24, max = 4 }: AvatarStackProps) {
  const visible = members.slice(0, max);
  const overflow = members.length - visible.length;
  return (
    <div className="flex items-center">
      {visible.map((m, i) => {
        const key = typeof m === "string" ? m : (m.id ?? m.name);
        return (
          <div
            key={key}
            style={{ marginLeft: i === 0 ? 0 : -8, zIndex: 10 - i }}
          >
            <Avatar member={m} size={size} ring />
          </div>
        );
      })}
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
