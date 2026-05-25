import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditColumn, getCurrentUser } from "@/lib/auth";
import {
  reorderCards,
  type ReorderColumnInput,
} from "@/lib/data/cards";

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

    await reorderCards(columns);
    return ok({ updated: columns.reduce((s, c) => s + c.cardIds.length, 0) });
  } catch (e) {
    return serverError(e);
  }
}
