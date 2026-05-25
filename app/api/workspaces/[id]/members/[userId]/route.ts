import type { NextRequest } from "next/server";
import { forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { removeMember } from "@/lib/data/members";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string; userId: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const member = await isWorkspaceMember(user.id, params.id);
    if (!member) return forbidden();
    const result = await removeMember(params.id, params.userId);
    return ok(result);
  } catch (e) {
    return serverError(e);
  }
}
