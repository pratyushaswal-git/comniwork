import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditBoard, getCurrentUser } from "@/lib/auth";
import { deleteBoard, updateBoard } from "@/lib/data/boards";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditBoard(user.id, params.id);
    if (!allowed) return forbidden();
    const body = await req.json().catch(() => ({}));
    const updates: { name?: string; description?: string | null } = {};
    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (body.description === null) updates.description = null;
    else if (typeof body.description === "string")
      updates.description = body.description;
    if (Object.keys(updates).length === 0) return fail("Nothing to update.");
    const board = await updateBoard(params.id, updates);
    return ok(board);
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
    const allowed = await canEditBoard(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteBoard(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
