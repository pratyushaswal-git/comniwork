import type { NextRequest } from "next/server";
import { fail, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { createWorkspace } from "@/lib/data/workspaces";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return fail("Name is required.");
    const color = typeof body.color === "string" ? body.color : undefined;
    const ws = await createWorkspace({ name, userId: user.id, color });
    return ok(ws);
  } catch (e) {
    return serverError(e);
  }
}
