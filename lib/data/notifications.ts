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
  | "CARD_MOVED"
  | "WORKSPACE_INVITE";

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
//
// Performance note: rather than pull every card with `dueDate <=
// tomorrow`, we run two narrow queries — one for the strict DUE_SOON
// window (`now < dueDate <= now+24h`) and one for OVERDUE
// (`dueDate < startOfToday`). On a workspace with thousands of cards
// this keeps each pass small.
const CARD_SWEEP_SELECT = {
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
} as const;

type SweepCard = {
  id: string;
  title: string;
  dueDate: Date | null;
  column: {
    name: string;
    board: { id: string; workspace: { slug: string } };
  };
  assignees: { userId: string }[];
};

async function writeSweepRows(
  cards: SweepCard[],
  type: "DUE_SOON" | "OVERDUE",
  dayStart: Date,
): Promise<number> {
  let created = 0;
  for (const card of cards) {
    if (card.column.name.toLowerCase() === "done") continue;
    const message =
      type === "OVERDUE"
        ? `"${card.title}" is overdue`
        : `"${card.title}" is due within 24 hours`;
    const linkTo = cardLinkTo({
      id: card.id,
      title: card.title,
      column: card.column,
    });
    for (const a of card.assignees) {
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
      created++;
    }
  }
  return created;
}

export async function runDueDateNotifier(
  now: Date = new Date(),
): Promise<DueSweepSummary> {
  const dayStart = startOfDay(now);
  const dueWindowEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const [dueSoonCards, overdueCards] = await Promise.all([
    prisma.card.findMany({
      where: {
        dueDate: { gt: now, lte: dueWindowEnd },
        assignees: { some: {} },
        archivedAt: null,
        column: { name: { not: "Done" } },
      },
      select: CARD_SWEEP_SELECT,
    }),
    prisma.card.findMany({
      where: {
        dueDate: { lt: dayStart },
        assignees: { some: {} },
        archivedAt: null,
        column: { name: { not: "Done" } },
      },
      select: CARD_SWEEP_SELECT,
    }),
  ]);

  const [dueSoonCreated, overdueCreated] = await Promise.all([
    writeSweepRows(dueSoonCards, "DUE_SOON", dayStart),
    writeSweepRows(overdueCards, "OVERDUE", dayStart),
  ]);

  return {
    dueSoonCreated,
    overdueCreated,
    evaluated: dueSoonCards.length + overdueCards.length,
  };
}
