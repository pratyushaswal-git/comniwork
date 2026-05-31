// Small shared helpers.

// Conditional className join — accepts strings, falsy values, or arrays.
// Tiny stand-in for the popular `clsx` package; we only need the falsy
// filter, so no need to pull in a dependency.
export function cn(
  ...parts: Array<string | false | null | undefined | 0 | Array<string | false | null | undefined | 0>>
): string {
  const out: string[] = [];
  for (const p of parts) {
    if (!p) continue;
    if (Array.isArray(p)) {
      for (const q of p) if (q) out.push(q);
    } else {
      out.push(p);
    }
  }
  return out.join(" ");
}

const AVATAR_PALETTE = [
  "#4F46E5",
  "#10B981",
  "#F59E0B",
  "#F43F5E",
  "#8B5CF6",
  "#3B82F6",
];

// Deterministic avatar color derived from a stable seed (e.g. a user id).
export function avatarColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(h, 31) + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[h % AVATAR_PALETTE.length];
}
