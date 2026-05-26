import type { NextRequest } from "next/server";
import { forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser, isWorkspaceMember } from "@/lib/auth";
import { getBoardCardCatalog } from "@/lib/data/boards";

// GET /api/workspaces/[id]/catalog
// Returns the workspace's boards each with their cards — feeds the
// Note editor's "Link to card" picker.
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const member = await isWorkspaceMember(user.id, params.id);
    if (!member) return forbidden();
    const catalog = await getBoardCardCatalog(params.id);
    return ok(catalog);
  } catch (e) {
    return serverError(e);
  }
}
