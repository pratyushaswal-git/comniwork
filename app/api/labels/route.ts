import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { createLabel, getWorkspaceLabels } from "@/lib/data/labels";

// GET /api/labels?workspaceId=xxx — list all labels in a workspace.
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const workspaceId = req.nextUrl.searchParams.get("workspaceId") ?? "";
    if (!workspaceId) return fail("workspaceId is required.");
    const member = await isWorkspaceMember(user.id, workspaceId);
    if (!member) return forbidden();
    const labels = await getWorkspaceLabels(workspaceId);
    return ok(labels);
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/labels  { workspaceId, name, color }
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const workspaceId =
      typeof body.workspaceId === "string" ? body.workspaceId : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const color = typeof body.color === "string" ? body.color : "";
    if (!workspaceId || !name || !color) {
      return fail("workspaceId, name and color are required.");
    }
    const member = await isWorkspaceMember(user.id, workspaceId);
    if (!member) return forbidden();
    const label = await createLabel({ workspaceId, name, color });
    return ok(label);
  } catch (e) {
    return serverError(e);
  }
}
