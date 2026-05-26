import { ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import {
  getMyNotifications,
  getUnreadCount,
} from "@/lib/data/notifications";

// GET /api/notifications — the signed-in user's own notifications.
// Returns `{ items, unreadCount }` so the dropdown + bell badge can
// fetch in one round-trip.
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const [items, unreadCount] = await Promise.all([
      getMyNotifications(user.id),
      getUnreadCount(user.id),
    ]);
    return ok({ items, unreadCount });
  } catch (e) {
    return serverError(e);
  }
}
