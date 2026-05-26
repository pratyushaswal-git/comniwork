import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditColumn, getCurrentUser } from "@/lib/auth";
import { logActivity } from "@/lib/data/activity";
import { createCard } from "@/lib/data/cards";
import { notifyAssigned } from "@/lib/data/notifications";
import type { Priority } from "@/types";

const ALLOWED_PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const columnId = typeof body.columnId === "string" ? body.columnId : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!columnId || !title) {
      return fail("columnId and title are required.");
    }
    const allowed = await canEditColumn(user.id, columnId);
    if (!allowed) return forbidden();

    const priority: Priority | undefined =
      typeof body.priority === "string" &&
      ALLOWED_PRIORITIES.includes(body.priority as Priority)
        ? (body.priority as Priority)
        : undefined;
    const description =
      typeof body.description === "string" ? body.description : null;
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate
        ? new Date(body.dueDate)
        : null;
    const assigneeIds = Array.isArray(body.assigneeIds)
      ? body.assigneeIds.filter((s: unknown): s is string => typeof s === "string")
      : undefined;

    const card = await createCard({
      columnId,
      title,
      description,
      priority,
      dueDate,
      assigneeIds,
    });
    await logActivity({
      cardId: card.id,
      userId: user.id,
      action: `created this card`,
    });
    if (assigneeIds && assigneeIds.length > 0) {
      await notifyAssigned({
        cardId: card.id,
        actorId: user.id,
        addedUserIds: assigneeIds,
      });
    }
    return ok(card);
  } catch (e) {
    return serverError(e);
  }
}
