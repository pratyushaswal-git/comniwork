import type { NextRequest } from "next/server";
import { ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { getArchivedCardsForBoard } from "@/lib/data/cards";

// GET /api/boards/[id]/archived — archived cards for one board, newest
// first. getArchivedCardsForBoard already scopes by workspace membership,
// so a non-member simply gets an empty list.
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const rows = await getArchivedCardsForBoard(params.id, user.id);
    return ok(rows);
  } catch (e) {
    return serverError(e);
  }
}
