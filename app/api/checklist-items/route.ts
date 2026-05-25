import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditChecklist, getCurrentUser } from "@/lib/auth";
import { createChecklistItem } from "@/lib/data/checklists";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const checklistId =
      typeof body.checklistId === "string" ? body.checklistId : "";
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!checklistId || !text) {
      return fail("checklistId and text are required.");
    }
    const allowed = await canEditChecklist(user.id, checklistId);
    if (!allowed) return forbidden();
    const item = await createChecklistItem({ checklistId, text });
    return ok(item);
  } catch (e) {
    return serverError(e);
  }
}
