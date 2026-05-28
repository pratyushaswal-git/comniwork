import type { NextRequest } from "next/server";
import { ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { declineInvite } from "@/lib/data/invites";

// POST /api/invites/[id]/decline
export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const result = await declineInvite(params.id, user.id);
    return ok(result);
  } catch (e) {
    return serverError(e);
  }
}
