import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditColumn, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/data/activity";
import {
  reorderCards,
  type ReorderColumnInput,
} from "@/lib/data/cards";
import { notifyCardDone } from "@/lib/data/notifications";

// POST /api/cards/reorder
// Body: { columns: [{ columnId: string, cardIds: string[] }] }
// Re-packs positions and updates columnId for cards that moved.
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const raw = Array.isArray(body.columns) ? body.columns : null;
    if (!raw) return fail("columns array is required.");

    const columns: ReorderColumnInput[] = [];
    for (const c of raw) {
      if (typeof c?.columnId !== "string" || !Array.isArray(c?.cardIds)) {
        return fail("Each column needs a columnId and cardIds array.");
      }
      const cardIds = c.cardIds.filter(
        (s: unknown): s is string => typeof s === "string",
      );
      columns.push({ columnId: c.columnId, cardIds });
    }

    // Membership check — caller must be allowed to edit every column touched.
    for (const c of columns) {
      const ok2 = await canEditColumn(user.id, c.columnId);
      if (!ok2) return forbidden();
    }

    // Snapshot pre-write columnIds so we can log cross-column moves.
    const allCardIds = columns.flatMap((c) => c.cardIds);
    const before = allCardIds.length
      ? await prisma.card.findMany({
          where: { id: { in: allCardIds } },
          select: { id: true, columnId: true },
        })
      : [];
    const beforeColMap = new Map(before.map((c) => [c.id, c.columnId]));
    const destColNames = new Map<string, string>();
    if (columns.length) {
      const colRows = await prisma.column.findMany({
        where: { id: { in: columns.map((c) => c.columnId) } },
        select: { id: true, name: true },
      });
      for (const r of colRows) destColNames.set(r.id, r.name);
    }

    await reorderCards(columns);

    // Log cross-column moves + fan out CARD_MOVED → "Done" notifications.
    for (const c of columns) {
      const destName = destColNames.get(c.columnId) ?? "another column";
      const intoDone = destName.toLowerCase() === "done";
      for (const cardId of c.cardIds) {
        const prevCol = beforeColMap.get(cardId);
        if (prevCol && prevCol !== c.columnId) {
          await logActivity({
            cardId,
            userId: user.id,
            action: `moved this to "${destName}"`,
          });
          if (intoDone) {
            await notifyCardDone({ cardId, actorId: user.id });
          }
        }
      }
    }

    return ok({ updated: columns.reduce((s, c) => s + c.cardIds.length, 0) });
  } catch (e) {
    return serverError(e);
  }
}
