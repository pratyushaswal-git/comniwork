import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { moveFolder } from "@/lib/data/notes";

// POST /api/notes/folders
// Body: { workspaceId, from: string | null, to: string | null }
//
// Bulk rename / delete a folder. "Rename" sets `to` to the new name;
// "Delete" sets `to` to null (everything moves to Uncategorized).
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const workspaceId =
      typeof body.workspaceId === "string" ? body.workspaceId : "";
    if (!workspaceId) return fail("workspaceId is required.");
    const member = await isWorkspaceMember(user.id, workspaceId);
    if (!member) return forbidden();
    const from =
      body.from === null
        ? null
        : typeof body.from === "string"
          ? body.from
          : undefined;
    const to =
      body.to === null
        ? null
        : typeof body.to === "string" && body.to.trim()
          ? body.to.trim()
          : null;
    if (from === undefined) return fail("from is required.");
    const result = await moveFolder(workspaceId, from, to);
    return ok({ moved: result.count });
  } catch (e) {
    return serverError(e);
  }
}
