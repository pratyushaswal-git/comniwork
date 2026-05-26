import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { canEditComment, getCurrentUser } from "@/lib/auth";
import { deleteComment, updateComment } from "@/lib/data/comments";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditComment(user.id, params.id);
    if (!allowed) return forbidden();
    const body = await req.json().catch(() => ({}));
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content) return fail("content is required.");
    const c = await updateComment(params.id, content);
    return ok(c);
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
    const allowed = await canEditComment(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteComment(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
