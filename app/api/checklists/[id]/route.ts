import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditChecklist, getCurrentUser } from "@/lib/auth";
import { deleteChecklist, updateChecklist } from "@/lib/data/checklists";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditChecklist(user.id, params.id);
    if (!allowed) return forbidden();
    const body = await req.json().catch(() => ({}));
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) return fail("title is required.");
    const cl = await updateChecklist(params.id, { title });
    return ok(cl);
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
    const allowed = await canEditChecklist(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteChecklist(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
