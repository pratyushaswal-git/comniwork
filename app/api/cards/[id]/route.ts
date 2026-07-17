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
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/data/activity";
import {
  type CardUpdate,
  deleteCard,
  getCardDetail,
  setCardAssignees,
  updateCard,
} from "@/lib/data/cards";
import { setCardLabels } from "@/lib/data/labels";
import { notifyAssigned, notifyCardDone } from "@/lib/data/notifications";
import { RECURRING_RULES, type RecurringRule } from "@/lib/data/recurring";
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

    // Snapshot the card pre-write so we can diff for the activity log.
    const before = await prisma.card.findUnique({
      where: { id: params.id },
      include: {
        column: { select: { id: true, name: true } },
        assignees: { include: { user: { select: { id: true, name: true } } } },
        labels: { include: { label: { select: { id: true, name: true } } } },
      },
    });
    if (!before) return notFound("Card not found.");

    const body = await req.json().catch(() => ({}));
    const updates: CardUpdate = {};

    if (typeof body.title === "string" && body.title.trim()) {
      updates.title = body.title.trim();
    }
    if (body.description === null) updates.description = null;
    else if (typeof body.description === "string")
      updates.description = body.description;
    let newColumnName: string | null = null;
    if (typeof body.columnId === "string" && body.columnId) {
      const ok2 = await canEditColumn(user.id, body.columnId);
      if (!ok2) return forbidden();
      updates.columnId = body.columnId;
      const newCol = await prisma.column.findUnique({
        where: { id: body.columnId },
        select: { name: true },
      });
      newColumnName = newCol?.name ?? null;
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
      // First time this card becomes a carrier: give it a series id and
      // anchor lastRecurredAt to now so it isn't immediately treated as
      // overdue for a spawn (see lib/data/recurring.ts).
      if (body.isRecurring && !before.recurringSeriesId) {
        updates.recurringSeriesId = params.id;
        updates.lastRecurredAt = new Date();
      }
    }
    if (body.recurringRule === null) updates.recurringRule = null;
    else if (typeof body.recurringRule === "string") {
      if (!RECURRING_RULES.includes(body.recurringRule as RecurringRule)) {
        return fail("Unknown recurrence rule.");
      }
      updates.recurringRule = body.recurringRule;
    }
    if (typeof body.recurringPaused === "boolean") {
      updates.recurringPaused = body.recurringPaused;
    }

    const wantsAssignees = Array.isArray(body.assigneeIds);
    const assigneeIds = wantsAssignees
      ? (body.assigneeIds as unknown[]).filter(
          (s): s is string => typeof s === "string",
        )
      : null;
    const wantsLabels = Array.isArray(body.labelIds);
    const labelIds = wantsLabels
      ? (body.labelIds as unknown[]).filter(
          (s): s is string => typeof s === "string",
        )
      : null;

    if (
      Object.keys(updates).length === 0 &&
      !wantsAssignees &&
      !wantsLabels
    ) {
      return fail("Nothing to update.");
    }
    if (Object.keys(updates).length > 0) {
      await updateCard(params.id, updates);
    }
    if (assigneeIds) {
      await setCardAssignees(params.id, assigneeIds);
    }
    if (labelIds) {
      await setCardLabels(params.id, labelIds);
    }

    // ——— Activity log (best-effort) ———
    const cardId = params.id;
    const userId = user.id;

    if (updates.columnId && updates.columnId !== before.columnId) {
      await logActivity({
        cardId,
        userId,
        action: `moved this to "${newColumnName ?? "another column"}"`,
      });
    }
    if (updates.title && updates.title !== before.title) {
      await logActivity({
        cardId,
        userId,
        action: `renamed this to "${updates.title}"`,
      });
    }
    if (updates.priority && updates.priority !== before.priority) {
      await logActivity({
        cardId,
        userId,
        action: `set priority to ${updates.priority}`,
      });
    }
    if (
      Object.prototype.hasOwnProperty.call(updates, "dueDate") &&
      String(updates.dueDate ?? "") !== String(before.dueDate ?? "")
    ) {
      const action = updates.dueDate
        ? `set due date to ${new Date(updates.dueDate).toLocaleDateString()}`
        : "cleared the due date";
      await logActivity({ cardId, userId, action });
    }
    if (
      updates.columnId &&
      updates.columnId !== before.columnId &&
      newColumnName?.toLowerCase() === "done"
    ) {
      await notifyCardDone({ cardId, actorId: userId });
    }
    if (assigneeIds) {
      const beforeIds = before.assignees.map((a) => a.user.id);
      const beforeMap = new Map(
        before.assignees.map((a) => [a.user.id, a.user.name]),
      );
      const added = assigneeIds.filter((u) => !beforeIds.includes(u));
      const removed = beforeIds.filter((u) => !assigneeIds.includes(u));
      if (added.length > 0) {
        await notifyAssigned({
          cardId,
          actorId: userId,
          addedUserIds: added,
        });
      }
      if (added.length || removed.length) {
        // Fetch names for added users.
        const addedUsers = added.length
          ? await prisma.user.findMany({
              where: { id: { in: added } },
              select: { id: true, name: true },
            })
          : [];
        const addedNames = addedUsers.map((u) => u.name).join(", ");
        const removedNames = removed
          .map((id) => beforeMap.get(id) ?? "someone")
          .join(", ");
        const parts: string[] = [];
        if (addedNames) parts.push(`assigned ${addedNames}`);
        if (removedNames) parts.push(`unassigned ${removedNames}`);
        await logActivity({ cardId, userId, action: parts.join(" and ") });
      }
    }
    if (labelIds) {
      const beforeIds = before.labels.map((l) => l.label.id);
      const beforeMap = new Map(
        before.labels.map((l) => [l.label.id, l.label.name]),
      );
      const added = labelIds.filter((l) => !beforeIds.includes(l));
      const removed = beforeIds.filter((l) => !labelIds.includes(l));
      if (added.length || removed.length) {
        const addedRows = added.length
          ? await prisma.label.findMany({
              where: { id: { in: added } },
              select: { id: true, name: true },
            })
          : [];
        const parts: string[] = [];
        if (addedRows.length) {
          parts.push(`added label "${addedRows.map((l) => l.name).join('", "')}"`);
        }
        if (removed.length) {
          parts.push(
            `removed label "${removed.map((id) => beforeMap.get(id) ?? "?").join('", "')}"`,
          );
        }
        await logActivity({ cardId, userId, action: parts.join(" and ") });
      }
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
