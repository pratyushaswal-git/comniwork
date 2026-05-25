import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditLabel, getCurrentUser } from "@/lib/auth";
import { deleteLabel, updateLabel } from "@/lib/data/labels";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditLabel(user.id, params.id);
    if (!allowed) return forbidden();
    const body = await req.json().catch(() => ({}));
    const updates: { name?: string; color?: string } = {};
    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.color === "string" && body.color) {
      updates.color = body.color;
    }
    if (Object.keys(updates).length === 0) return fail("Nothing to update.");
    const label = await updateLabel(params.id, updates);
    return ok(label);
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
    const allowed = await canEditLabel(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteLabel(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
