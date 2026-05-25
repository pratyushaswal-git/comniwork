import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditCard, getCurrentUser } from "@/lib/auth";
import { createChecklist } from "@/lib/data/checklists";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const cardId = typeof body.cardId === "string" ? body.cardId : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!cardId || !title) return fail("cardId and title are required.");
    const allowed = await canEditCard(user.id, cardId);
    if (!allowed) return forbidden();
    const cl = await createChecklist({ cardId, title });
    return ok(cl);
  } catch (e) {
    return serverError(e);
  }
}
