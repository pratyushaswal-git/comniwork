import { ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { getPendingInvitesForUser } from "@/lib/data/invites";

// GET /api/invites — pending invites for the signed-in user.
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const items = await getPendingInvitesForUser(user.id);
    return ok({ items });
  } catch (e) {
    return serverError(e);
  }
}
