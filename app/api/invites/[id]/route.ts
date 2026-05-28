import type { NextRequest } from "next/server";
import { ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { revokeInvite } from "@/lib/data/invites";

// DELETE /api/invites/[id] — revoke a pending invite (from Settings).
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const result = await revokeInvite(params.id, user.id);
    return ok(result);
  } catch (e) {
    return serverError(e);
  }
}
