import { prisma } from "@/lib/prisma";
import { CARD_INCLUDE, toCardView, type CardView } from "./view-models";

// All cards assigned to a given user, across every workspace they're in.
export async function getCardsAssignedToUser(
  userId: string,
): Promise<CardView[]> {
  const cards = await prisma.card.findMany({
    where: { assignees: { some: { userId } } },
    include: CARD_INCLUDE,
    orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
  });
  return cards.map(toCardView);
}

// Stats for the dashboard's signed-in user.
export interface UserCardStats {
  total: number;
  dueToday: number;
  overdue: number;
  doneThisWeek: number;
}

export async function getUserCardStats(userId: string): Promise<UserCardStats> {
  const cards = await getCardsAssignedToUser(userId);
  const startOfWeek = new Date();
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // Sunday

  let dueToday = 0;
  let overdue = 0;
  let doneThisWeek = 0;
  for (const c of cards) {
    if (c.dueState === "today") dueToday++;
    if (c.dueState === "overdue") overdue++;
    if (c.dueState === "done") doneThisWeek++;
  }

  return {
    total: cards.length,
    dueToday,
    overdue,
    doneThisWeek,
  };
}

// ——— Mutations ———

import type { Priority } from "@/types";

export async function createCard(opts: {
  columnId: string;
  title: string;
  description?: string | null;
  priority?: Priority;
  dueDate?: Date | null;
  assigneeIds?: string[];
}) {
  const last = await prisma.card.findFirst({
    where: { columnId: opts.columnId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const position = (last?.position ?? -1) + 1;
  return prisma.card.create({
    data: {
      title: opts.title,
      columnId: opts.columnId,
      position,
      priority: opts.priority ?? "MEDIUM",
      description: opts.description ?? null,
      dueDate: opts.dueDate ?? null,
      assignees: opts.assigneeIds?.length
        ? { create: opts.assigneeIds.map((userId) => ({ userId })) }
        : undefined,
    },
  });
}

export interface CardUpdate {
  title?: string;
  description?: string | null;
  columnId?: string;
  position?: number;
  priority?: Priority;
  dueDate?: Date | null;
  isRecurring?: boolean;
  recurringRule?: string | null;
  recurringPaused?: boolean;
}

export async function updateCard(id: string, opts: CardUpdate) {
  return prisma.card.update({ where: { id }, data: opts });
}

// Reorder one or more columns at once. Each entry's `cardIds` is the full
// new ordering for that column — positions are re-packed 0..N-1 and any
// card's `columnId` is updated to match its destination column.
export interface ReorderColumnInput {
  columnId: string;
  cardIds: string[];
}

export async function reorderCards(columns: ReorderColumnInput[]) {
  const updates = columns.flatMap((col) =>
    col.cardIds.map((cardId, position) =>
      prisma.card.update({
        where: { id: cardId },
        data: { columnId: col.columnId, position },
      }),
    ),
  );
  if (updates.length === 0) return;
  await prisma.$transaction(updates);
}

// Manual cascade — Comniwork's schema doesn't (yet) declare onDelete: Cascade,
// so we tear children down explicitly inside a single transaction.
export async function deleteCard(id: string) {
  return prisma.$transaction([
    prisma.checklistItem.deleteMany({
      where: { checklist: { cardId: id } },
    }),
    prisma.checklist.deleteMany({ where: { cardId: id } }),
    prisma.cardAssignee.deleteMany({ where: { cardId: id } }),
    prisma.cardLabel.deleteMany({ where: { cardId: id } }),
    prisma.comment.deleteMany({ where: { cardId: id } }),
    prisma.attachment.deleteMany({ where: { cardId: id } }),
    prisma.activity.deleteMany({ where: { cardId: id } }),
    prisma.card.delete({ where: { id } }),
  ]);
}
