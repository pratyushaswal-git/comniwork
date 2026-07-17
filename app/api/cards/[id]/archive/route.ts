import type { NextRequest } from "next/server";
import { forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditCard, getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/data/activity";
import { archiveCard, restoreCard } from "@/lib/data/cards";

// POST /api/cards/[id]/archive — archive a card (reversible soft-delete).
export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditCard(user.id, params.id);
    if (!allowed) return forbidden();
    await archiveCard(params.id);
    await logActivity({
      cardId: params.id,
      userId: user.id,
      action: "archived this card",
    });
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}

// DELETE /api/cards/[id]/archive — restore a previously archived card.
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditCard(user.id, params.id);
    if (!allowed) return forbidden();
    await restoreCard(params.id);
    await logActivity({
      cardId: params.id,
      userId: user.id,
      action: "restored this card",
    });
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
