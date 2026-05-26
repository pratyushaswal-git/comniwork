import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import {
  createNote,
  getNotesByWorkspace,
  searchNotes,
} from "@/lib/data/notes";

// GET /api/notes?workspaceId=…&q=…
// List or search notes within a workspace.
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const workspaceId = req.nextUrl.searchParams.get("workspaceId") ?? "";
    if (!workspaceId) return fail("workspaceId is required.");
    const member = await isWorkspaceMember(user.id, workspaceId);
    if (!member) return forbidden();
    const q = req.nextUrl.searchParams.get("q") ?? "";
    const rows = q.trim()
      ? await searchNotes(workspaceId, q)
      : await getNotesByWorkspace(workspaceId);
    return ok(rows);
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/notes  { workspaceId, title?, content?, folder? }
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
    const title =
      typeof body.title === "string" && body.title.trim()
        ? body.title.trim()
        : "Untitled note";
    const content =
      body.content === null
        ? null
        : typeof body.content === "string"
          ? body.content
          : null;
    const folder =
      typeof body.folder === "string" && body.folder.trim()
        ? body.folder.trim()
        : null;
    const note = await createNote({
      workspaceId,
      authorId: user.id,
      title,
      content,
      folder,
    });
    return ok(note);
  } catch (e) {
    return serverError(e);
  }
}
