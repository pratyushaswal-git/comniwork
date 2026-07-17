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
    const updates: {
      name?: string;
      description?: string | null;
      autoArchiveDoneDays?: number;
    } = {};
    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (body.description === null) updates.description = null;
    else if (typeof body.description === "string")
      updates.description = body.description;
    if (typeof body.autoArchiveDoneDays === "number") {
      if (
        !Number.isInteger(body.autoArchiveDoneDays) ||
        body.autoArchiveDoneDays < 0 ||
        body.autoArchiveDoneDays > 365
      ) {
        return fail("autoArchiveDoneDays must be an integer between 0 and 365.");
      }
      updates.autoArchiveDoneDays = body.autoArchiveDoneDays;
    }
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
