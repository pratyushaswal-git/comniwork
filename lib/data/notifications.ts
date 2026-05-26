import { prisma } from "@/lib/prisma";

export interface NotificationRow {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  linkTo: string | null;
  createdAt: string; // ISO
}

function shape(row: {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  linkTo: string | null;
  createdAt: Date;
}): NotificationRow {
  return {
    id: row.id,
    type: row.type,
    message: row.message,
    isRead: row.isRead,
    linkTo: row.linkTo,
    createdAt: row.createdAt.toISOString(),
  };
}

// All notifications for a user, newest first. Capped to keep the
// dropdown lean — older items are still in the table for any future
// "all activity" view.
export async function getMyNotifications(
  userId: string,
  limit = 30,
): Promise<NotificationRow[]> {
  const rows = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map(shape);
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({ where: { userId, isRead: false } });
}

export async function markRead(id: string, userId: string) {
  // The {id, userId} guard keeps users from flipping somebody else's row
  // even if they guess an id.
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { isRead: true },
  });
}

export async function markAllRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}

// ——— Writers ———

export type NotificationType =
  | "ASSIGNED"
  | "MENTIONED"
  | "DUE_SOON"
  | "OVERDUE"
  | "CARD_MOVED";

interface CardLineageForLink {
  id: string;
  title: string;
  column: {
    board: {
      id: string;
      workspace: { slug: string };
    };
  };
}

function cardLinkTo(card: CardLineageForLink): string {
  return `/${card.column.board.workspace.slug}/boards/${card.column.board.id}?card=${card.id}`;
}

// Notify each newly-added assignee (excluding the actor) that they were
// assigned a card. Best-effort: errors are swallowed.
export async function notifyAssigned(opts: {
  cardId: string;
  actorId: string;
  addedUserIds: string[];
}) {
  const recipients = opts.addedUserIds.filter((u) => u !== opts.actorId);
  if (recipients.length === 0) return;
  try {
    const card = await prisma.card.findUnique({
      where: { id: opts.cardId },
      select: {
        id: true,
        title: true,
        column: {
          select: {
            board: {
              select: {
                id: true,
                workspace: { select: { slug: true } },
              },
            },
          },
        },
      },
    });
    if (!card) return;
    const actor = await prisma.user.findUnique({
      where: { id: opts.actorId },
      select: { name: true },
    });
    const actorName = actor?.name ?? "Someone";
    await prisma.notification.createMany({
      data: recipients.map((uid) => ({
        type: "ASSIGNED",
        message: `${actorName} assigned you to "${card.title}"`,
        userId: uid,
        linkTo: cardLinkTo(card),
      })),
    });
  } catch (e) {
    console.error("notifyAssigned failed", e);
  }
}

// Notify every assignee (except the actor) that a card has landed in
// the "Done" column.
export async function notifyCardDone(opts: {
  cardId: string;
  actorId: string;
}) {
  try {
    const card = await prisma.card.findUnique({
      where: { id: opts.cardId },
      select: {
        id: true,
        title: true,
        assignees: { select: { userId: true } },
        column: {
          select: {
            board: {
              select: {
                id: true,
                workspace: { select: { slug: true } },
              },
            },
          },
        },
      },
    });
    if (!card) return;
    const recipients = card.assignees
      .map((a) => a.userId)
      .filter((u) => u !== opts.actorId);
    if (recipients.length === 0) return;
    const actor = await prisma.user.findUnique({
      where: { id: opts.actorId },
      select: { name: true },
    });
    const actorName = actor?.name ?? "Someone";
    await prisma.notification.createMany({
      data: recipients.map((uid) => ({
        type: "CARD_MOVED",
        message: `${actorName} marked "${card.title}" as done`,
        userId: uid,
        linkTo: cardLinkTo(card),
      })),
    });
  } catch (e) {
    console.error("notifyCardDone failed", e);
  }
}

// ——— Due-date sweep (cron) ———

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export interface DueSweepSummary {
  dueSoonCreated: number;
  overdueCreated: number;
  evaluated: number;
}

// Fan out DUE_SOON / OVERDUE notifications to assignees of cards with
// upcoming or past due dates. Idempotent within a calendar day — we
// skip writing a row if the (user, card, type) tuple already has one
// today.
export async function runDueDateNotifier(
  now: Date = new Date(),
): Promise<DueSweepSummary> {
  const dayStart = startOfDay(now);
  const tomorrowEnd = new Date(dayStart);
  tomorrowEnd.setDate(tomorrowEnd.getDate() + 2); // covers next 24-48h safely

  const dueWindowEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  // Pull every assigned card with a due date that's either overdue
  // (relative to today's start) or within the next 24h. Skip cards in
  // "Done" columns (case-insensitive).
  const cards = await prisma.card.findMany({
    where: {
      dueDate: { lte: tomorrowEnd },
      assignees: { some: {} },
    },
    select: {
      id: true,
      title: true,
      dueDate: true,
      column: {
        select: {
          name: true,
          board: {
            select: {
              id: true,
              workspace: { select: { slug: true } },
            },
          },
        },
      },
      assignees: { select: { userId: true } },
    },
  });

  let dueSoonCreated = 0;
  let overdueCreated = 0;

  for (const card of cards) {
    if (!card.dueDate) continue;
    if (card.column.name.toLowerCase() === "done") continue;
    const due = card.dueDate;
    const isOverdue = due.getTime() < dayStart.getTime();
    const isDueSoon =
      !isOverdue &&
      due.getTime() > now.getTime() &&
      due.getTime() <= dueWindowEnd.getTime();
    if (!isOverdue && !isDueSoon) continue;

    const type: "DUE_SOON" | "OVERDUE" = isOverdue ? "OVERDUE" : "DUE_SOON";
    const message = isOverdue
      ? `"${card.title}" is overdue`
      : `"${card.title}" is due within 24 hours`;
    const linkTo = cardLinkTo({
      id: card.id,
      title: card.title,
      column: card.column,
    });

    for (const a of card.assignees) {
      // Idempotence: don't write if there's already a same-type
      // notification for this user+card created today.
      const existing = await prisma.notification.findFirst({
        where: {
          userId: a.userId,
          type,
          linkTo,
          createdAt: { gte: dayStart },
        },
        select: { id: true },
      });
      if (existing) continue;
      await prisma.notification.create({
        data: { type, message, userId: a.userId, linkTo },
      });
      if (isOverdue) overdueCreated++;
      else dueSoonCreated++;
    }
  }

  return { dueSoonCreated, overdueCreated, evaluated: cards.length };
}
