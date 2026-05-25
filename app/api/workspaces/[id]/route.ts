import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { updateWorkspace } from "@/lib/data/workspaces";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const member = await isWorkspaceMember(user.id, params.id);
    if (!member) return forbidden();
    const body = await req.json().catch(() => ({}));
    const updates: { name?: string; color?: string; icon?: string | null } =
      {};
    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.color === "string") updates.color = body.color;
    if (body.icon === null) updates.icon = null;
    else if (typeof body.icon === "string") updates.icon = body.icon;
    if (Object.keys(updates).length === 0) return fail("Nothing to update.");
    const ws = await updateWorkspace(params.id, updates);
    return ok(ws);
  } catch (e) {
    return serverError(e);
  }
}
