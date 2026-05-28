import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { inviteMemberByEmail } from "@/lib/data/invites";

// POST /api/workspaces/[id]/invites  { email }
// Invite an existing Comniwork user to this workspace (creates a pending
// invite + a notification — does NOT add them as a member yet).
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const member = await isWorkspaceMember(user.id, params.id);
    if (!member) return forbidden();
    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!email) return fail("Email is required.");
    const invite = await inviteMemberByEmail(params.id, email, user.id);
    return ok(invite);
  } catch (e) {
    return serverError(e);
  }
}
