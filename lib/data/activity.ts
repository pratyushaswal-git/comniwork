import { prisma } from "@/lib/prisma";

// Append an activity row. Best-effort — failures here are logged but not
// thrown, since activity logging is incidental to the user's mutation.
export async function logActivity(opts: {
  cardId: string;
  userId: string;
  action: string;
}) {
  try {
    await prisma.activity.create({
      data: {
        cardId: opts.cardId,
        userId: opts.userId,
        action: opts.action,
      },
    });
  } catch (e) {
    console.error("logActivity failed:", e);
  }
}
