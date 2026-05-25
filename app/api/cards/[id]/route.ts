import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  notFound,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { canEditCard, canEditColumn, getCurrentUser } from "@/lib/auth";
import {
  type CardUpdate,
  deleteCard,
  getCardDetail,
  setCardAssignees,
  updateCard,
} from "@/lib/data/cards";
import type { Priority } from "@/types";

const ALLOWED_PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const detail = await getCardDetail(params.id, user.id);
    if (!detail) return notFound("Card not found.");
    return ok(detail);
  } catch (e) {
    return serverError(e);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const allowed = await canEditCard(user.id, params.id);
    if (!allowed) return forbidden();

    const body = await req.json().catch(() => ({}));
    const updates: CardUpdate = {};

    if (typeof body.title === "string" && body.title.trim()) {
      updates.title = body.title.trim();
    }
    if (body.description === null) updates.description = null;
    else if (typeof body.description === "string")
      updates.description = body.description;
    if (typeof body.columnId === "string" && body.columnId) {
      // Moving to a new column — verify access to the destination too.
      const ok2 = await canEditColumn(user.id, body.columnId);
      if (!ok2) return forbidden();
      updates.columnId = body.columnId;
    }
    if (typeof body.position === "number" && Number.isFinite(body.position)) {
      updates.position = body.position;
    }
    if (
      typeof body.priority === "string" &&
      ALLOWED_PRIORITIES.includes(body.priority as Priority)
    ) {
      updates.priority = body.priority as Priority;
    }
    if (body.dueDate === null) updates.dueDate = null;
    else if (typeof body.dueDate === "string" && body.dueDate) {
      updates.dueDate = new Date(body.dueDate);
    }
    if (typeof body.isRecurring === "boolean") {
      updates.isRecurring = body.isRecurring;
    }
    if (body.recurringRule === null) updates.recurringRule = null;
    else if (typeof body.recurringRule === "string")
      updates.recurringRule = body.recurringRule;
    if (typeof body.recurringPaused === "boolean") {
      updates.recurringPaused = body.recurringPaused;
    }

    // Assignee set replacement — pass `assigneeIds: [...]`. Empty array
    // is meaningful (= clear all assignees), so we detect by presence.
    const wantsAssignees = Array.isArray(body.assigneeIds);
    const assigneeIds = wantsAssignees
      ? (body.assigneeIds as unknown[]).filter(
          (s): s is string => typeof s === "string",
        )
      : null;

    if (Object.keys(updates).length === 0 && !wantsAssignees) {
      return fail("Nothing to update.");
    }
    if (Object.keys(updates).length > 0) {
      await updateCard(params.id, updates);
    }
    if (assigneeIds) {
      await setCardAssignees(params.id, assigneeIds);
    }
    return ok({ id: params.id });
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
    const allowed = await canEditCard(user.id, params.id);
    if (!allowed) return forbidden();
    await deleteCard(params.id);
    return ok({ id: params.id });
  } catch (e) {
    return serverError(e);
  }
}
