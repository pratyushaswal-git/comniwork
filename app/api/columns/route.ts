import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditBoard, getCurrentUser } from "@/lib/auth";
import { createColumn } from "@/lib/data/columns";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const boardId = typeof body.boardId === "string" ? body.boardId : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!boardId || !name) return fail("boardId and name are required.");
    const allowed = await canEditBoard(user.id, boardId);
    if (!allowed) return forbidden();
    const color = typeof body.color === "string" ? body.color : undefined;
    const col = await createColumn({ boardId, name, color });
    return ok(col);
  } catch (e) {
    return serverError(e);
  }
}
