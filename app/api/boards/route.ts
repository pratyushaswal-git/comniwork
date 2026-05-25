import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { createBoard } from "@/lib/data/boards";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const workspaceId =
      typeof body.workspaceId === "string" ? body.workspaceId : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!workspaceId || !name) {
      return fail("workspaceId and name are required.");
    }
    const member = await isWorkspaceMember(user.id, workspaceId);
    if (!member) return forbidden();
    const description =
      typeof body.description === "string" ? body.description : null;
    const board = await createBoard({ workspaceId, name, description });
    return ok(board);
  } catch (e) {
    return serverError(e);
  }
}
