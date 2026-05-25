import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditChecklistItem, getCurrentUser } from "@/lib/auth";
import {
  deleteChecklistItem,
  updateChecklistItem,
} from "@/lib/data/checklists";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditChecklistItem(user.id, params.id);
    if (!allowed) return forbidden();
    const body = await req.json().catch(() => ({}));
    const updates: { text?: string; isCompleted?: boolean } = {};
    if (typeof body.text === "string" && body.text.trim()) {
      updates.text = body.text.trim();
    }
    if (typeof body.isCompleted === "boolean") {
      updates.isCompleted = body.isCompleted;
    }
    if (Object.keys(updates).length === 0) return fail("Nothing to update.");
    const item = await updateChecklistItem(params.id, updates);
    return ok(item);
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
    const allowed = await canEditChecklistItem(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteChecklistItem(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
