import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  notFound,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { canEditNote, getCurrentUser } from "@/lib/auth";
import {
  deleteNote,
  getNote,
  updateNote,
  type NoteUpdate,
} from "@/lib/data/notes";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditNote(user.id, params.id);
    if (!allowed) return forbidden();
    const note = await getNote(params.id);
    if (!note) return notFound("Note not found.");
    return ok(note);
  } catch (e) {
    return serverError(e);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditNote(user.id, params.id);
    if (!allowed) return forbidden();
    const body = await req.json().catch(() => ({}));
    const updates: NoteUpdate = {};
    if (typeof body.title === "string" && body.title.trim()) {
      updates.title = body.title.trim();
    }
    if (body.content === null) updates.content = null;
    else if (typeof body.content === "string") updates.content = body.content;
    if (body.folder === null) updates.folder = null;
    else if (typeof body.folder === "string") {
      updates.folder = body.folder.trim() || null;
    }
    if (typeof body.isPinned === "boolean") updates.isPinned = body.isPinned;
    if (Object.keys(updates).length === 0) return fail("Nothing to update.");
    const note = await updateNote(params.id, updates);
    return ok(note);
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditNote(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteNote(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
