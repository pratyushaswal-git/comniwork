import { ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { markAllRead } from "@/lib/data/notifications";

// POST /api/notifications/mark-all-read
export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const result = await markAllRead(user.id);
    return ok({ updated: result.count });
  } catch (e) {
    return serverError(e);
  }
}
