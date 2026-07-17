import type { NextRequest } from "next/server";
import { forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditColumn, getCurrentUser } from "@/lib/auth";
import { archiveAllInColumn } from "@/lib/data/cards";

// POST /api/columns/[id]/archive-cards — archive every live card in a
// column in one shot (e.g. "Archive all cards" from a Done column).
export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditColumn(user.id, params.id);
    if (!allowed) return forbidden();
    const archived = await archiveAllInColumn(params.id);
    return ok({ archived });
  } catch (e) {
    return serverError(e);
  }
}
