// Small shared helpers.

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
