import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditColumn, getCurrentUser } from "@/lib/auth";
import { deleteColumn, updateColumn } from "@/lib/data/columns";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditColumn(user.id, params.id);
    if (!allowed) return forbidden();
    const body = await req.json().catch(() => ({}));
    const updates: { name?: string; color?: string; position?: number } = {};
    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.color === "string") updates.color = body.color;
    if (typeof body.position === "number" && Number.isFinite(body.position)) {
      updates.position = body.position;
    }
    if (Object.keys(updates).length === 0) return fail("Nothing to update.");
    const col = await updateColumn(params.id, updates);
    return ok(col);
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
    const allowed = await canEditColumn(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteColumn(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
