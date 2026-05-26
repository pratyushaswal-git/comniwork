import type { NextRequest } from "next/server";
import { ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { markRead } from "@/lib/data/notifications";

// PATCH /api/notifications/[id] — mark one as read (always sets
// isRead:true; nothing else to update on a notification). The data-
// layer guard ensures users can only touch their own rows.
export async function PATCH(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const result = await markRead(params.id, user.id);
    return ok({ id: params.id, updated: result.count });
  } catch (e) {
    return serverError(e);
  }
}
