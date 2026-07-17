import { prisma } from "@/lib/prisma";
import {
  CARD_INCLUDE,
  toCardView,
  toUserLite,
  type CardView,
  type LabelView,
  type UserLite,
} from "./view-models";

// ——— Recurring cards listing (per workspace) ———
export interface RecurringRow {
  id: string;
  title: string;
  priority: Priority;
  recurringRule: string | null;
  recurringPaused: boolean;
  lastRecurredAt: string | null; // ISO
  createdAt: string; // ISO
  archivedAt: string | null; // ISO — set while awaiting the next spawn
  columnId: string;
  columnName: string;
  boardId: string;
  boardName: string;
  workspaceSlug: string;
  assignees: UserLite[];
}

export async function getRecurringCardsByWorkspace(
  workspaceId: string,
): Promise<RecurringRow[]> {
  // Not filtered by archivedAt: the carrier can be briefly archived while
  // awaiting its next spawn (archived by the sweep, respawned by the
  // recurring scheduler) — the management view should still show it during
  // that window rather than have the series vanish from the list.
  const rows = await prisma.card.findMany({
    where: {
      isRecurring: true,
      column: { board: { workspaceId } },
    },
    include: {
      column: {
        select: {
          id: true,
          name: true,
          board: {
            select: {
              id: true,
              name: true,
              workspace: { select: { slug: true } },
            },
          },
        },
      },
      assignees: { include: { user: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((c) => ({
    id: c.id,
    title: c.title,
    priority: c.priority as Priority,
    recurringRule: c.recurringRule,
    recurringPaused: c.recurringPaused,
    lastRecurredAt: c.lastRecurredAt ? c.lastRecurredAt.toISOString() : null,
    createdAt: c.createdAt.toISOString(),
    archivedAt: c.archivedAt ? c.archivedAt.toISOString() : null,
    columnId: c.columnId,
    columnName: c.column.name,
    boardId: c.column.board.id,
    boardName: c.column.board.name,
    workspaceSlug: c.column.board.workspace.slug,
    assignees: c.assignees.map((a) => toUserLite(a.user)),
  }));
}

// ——— Calendar: lightweight rows for cards with due dates in a workspace ———
export interface CalendarCardRow {
  id: string;
  title: string;
  priority: Priority;
  dueDate: string; // ISO
  columnId: string;
  columnName: string;
  boardId: string;
  boardName: string;
  isRecurring: boolean;
  done: boolean;
  assignees: UserLite[];
  labels: LabelView[];
}

export async function getCardsWithDueDateByWorkspace(
  workspaceId: string,
): Promise<CalendarCardRow[]> {
  const rows = await prisma.card.findMany({
    where: {
      dueDate: { not: null },
      archivedAt: null,
      column: { board: { workspaceId } },
    },
    include: {
      column: {
        select: {
          id: true,
          name: true,
          board: { select: { id: true, name: true } },
        },
      },
      assignees: { include: { user: true } },
      labels: { include: { label: true } },
    },
    orderBy: { dueDate: "asc" },
  });
  return rows.map((c) => ({
    id: c.id,
    title: c.title,
    priority: c.priority as Priority,
    dueDate: c.dueDate!.toISOString(),
    columnId: c.columnId,
    columnName: c.column.name,
    boardId: c.column.board.id,
    boardName: c.column.board.name,
    isRecurring: c.isRecurring,
    done: c.column.name.toLowerCase() === "done",
    assignees: c.assignees.map((a) => toUserLite(a.user)),
    labels: c.labels.map((cl) => ({
      id: cl.label.id,
      name: cl.label.name,
      color: cl.label.color,
    })),
  }));
}

// First board's "To Do" column in a workspace, used as the quick-add target
// for calendar empty-date taps. Falls back to the first column of the first
// board if no "To Do" exists.
export interface QuickAddTarget {
  boardId: string;
  boardName: string;
  columnId: string;
  columnName: string;
}

// All boards in a workspace with a default quick-add target column —
// the board's "To Do" if present, otherwise its first column. Used by the
// Calendar's board picker so each board has its own quick-add destination.
export interface CalendarBoardTarget {
  boardId: string;
  boardName: string;
  columnId: string | null;
  columnName: string | null;
}

export async function getCalendarBoardTargets(
  workspaceId: string,
): Promise<CalendarBoardTarget[]> {
  const boards = await prisma.board.findMany({
    where: { workspaceId },
    orderBy: { position: "asc" },
    select: {
      id: true,
      name: true,
      columns: {
        orderBy: { position: "asc" },
        select: { id: true, name: true },
      },
    },
  });
  return boards.map((b) => {
    const todo =
      b.columns.find((c) => c.name.toLowerCase() === "to do") ??
      b.columns[0] ??
      null;
    return {
      boardId: b.id,
      boardName: b.name,
      columnId: todo?.id ?? null,
      columnName: todo?.name ?? null,
    };
  });
}

export async function getQuickAddTargetForWorkspace(
  workspaceId: string,
): Promise<QuickAddTarget | null> {
  const board = await prisma.board.findFirst({
    where: { workspaceId },
    orderBy: { position: "asc" },
    select: {
      id: true,
      name: true,
      columns: {
        orderBy: { position: "asc" },
        select: { id: true, name: true },
      },
    },
  });
  if (!board || board.columns.length === 0) return null;
  const todo =
    board.columns.find((c) => c.name.toLowerCase() === "to do") ??
    board.columns[0];
  return {
    boardId: board.id,
    boardName: board.name,
    columnId: todo.id,
    columnName: todo.name,
  };
}

// Recently updated cards across every workspace the user belongs to.
// Used by the dashboard's "Recently Updated" section.
export async function getRecentlyUpdatedCardsForUser(
  userId: string,
  opts: { sinceDays?: number; limit?: number } = {},
): Promise<CardView[]> {
  const sinceDays = opts.sinceDays ?? 7;
  const limit = opts.limit ?? 6;
  const since = new Date();
  since.setDate(since.getDate() - sinceDays);
  const cards = await prisma.card.findMany({
    where: {
      updatedAt: { gte: since },
      archivedAt: null,
      column: { board: { workspace: { members: { some: { userId } } } } },
    },
    include: CARD_INCLUDE,
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
  return cards.map(toCardView);
}

// All cards assigned to a given user, across every workspace they're in.
export async function getCardsAssignedToUser(
  userId: string,
): Promise<CardView[]> {
  const cards = await prisma.card.findMany({
    where: { assignees: { some: { userId } }, archivedAt: null },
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
  archivedAt?: Date | null;
  isRecurring?: boolean;
  recurringRule?: string | null;
  recurringPaused?: boolean;
  recurringSeriesId?: string | null;
  lastRecurredAt?: Date | null;
}

export async function updateCard(id: string, opts: CardUpdate) {
  return prisma.card.update({ where: { id }, data: opts });
}

// Replace the card's assignee set with the given user ids — diff the
// existing rows so we minimise churn.
export async function setCardAssignees(cardId: string, userIds: string[]) {
  const existing = await prisma.cardAssignee.findMany({
    where: { cardId },
    select: { userId: true },
  });
  const existingIds = existing.map((e) => e.userId);
  const existingSet = new Set(existingIds);
  const nextSet = new Set(userIds);
  const toAdd = userIds.filter((u) => !existingSet.has(u));
  const toRemove = existingIds.filter((u) => !nextSet.has(u));
  if (toAdd.length === 0 && toRemove.length === 0) return;
  await prisma.$transaction([
    ...(toRemove.length
      ? [
          prisma.cardAssignee.deleteMany({
            where: { cardId, userId: { in: toRemove } },
          }),
        ]
      : []),
    ...toAdd.map((userId) =>
      prisma.cardAssignee.create({ data: { cardId, userId } }),
    ),
  ]);
}

// ——— Detail query ———

export interface ActivityView {
  id: string;
  action: string;
  createdAt: string;
  user: UserLite;
}

export interface CommentView {
  id: string;
  content: string;
  createdAt: string;
  user: UserLite;
}

export interface AttachmentView {
  id: string;
  name: string;
  url: string;
  createdAt: string;
}

export interface ChecklistItemView {
  id: string;
  text: string;
  isCompleted: boolean;
  position: number;
}

export interface ChecklistView {
  id: string;
  title: string;
  items: ChecklistItemView[];
}

export interface CardColumnOption {
  id: string;
  name: string;
}

// Full card-detail payload — drives the CardModal.
export interface CardDetail {
  id: string;
  title: string;
  description: string | null;
  columnId: string;
  columnName: string;
  boardId: string;
  boardName: string;
  workspaceId: string;
  workspaceName: string;
  workspaceColor: string;
  workspaceSlug: string;
  priority: Priority;
  dueDate: string | null; // ISO
  archivedAt: string | null; // ISO
  isRecurring: boolean;
  recurringRule: string | null;
  recurringPaused: boolean;
  assignees: UserLite[];
  labels: LabelView[];
  checklists: ChecklistView[];
  comments: CommentView[];
  attachments: AttachmentView[];
  activities: ActivityView[];
  createdAt: string; // ISO
  // Pickers
  members: UserLite[];
  availableColumns: CardColumnOption[];
  availableLabels: LabelView[];
}

export async function getCardDetail(
  cardId: string,
  userId: string,
): Promise<CardDetail | null> {
  const card = await prisma.card.findFirst({
    where: {
      id: cardId,
      column: { board: { workspace: { members: { some: { userId } } } } },
    },
    include: {
      column: {
        include: {
          board: {
            include: {
              workspace: {
                select: { id: true, name: true, color: true, slug: true },
              },
              columns: {
                orderBy: { position: "asc" },
                select: { id: true, name: true },
              },
            },
          },
        },
      },
      assignees: { include: { user: true } },
      labels: { include: { label: true } },
      checklists: {
        orderBy: { id: "asc" },
        include: {
          items: { orderBy: { position: "asc" } },
        },
      },
      activities: {
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { user: true },
      },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { user: true },
      },
      attachments: {
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!card) return null;

  const [wsMembers, wsLabels] = await Promise.all([
    prisma.workspaceMember.findMany({
      where: { workspaceId: card.column.board.workspace.id },
      include: { user: true },
      orderBy: { joinedAt: "asc" },
    }),
    prisma.label.findMany({
      where: { workspaceId: card.column.board.workspace.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    id: card.id,
    title: card.title,
    description: card.description,
    columnId: card.columnId,
    columnName: card.column.name,
    boardId: card.column.board.id,
    boardName: card.column.board.name,
    workspaceId: card.column.board.workspace.id,
    workspaceName: card.column.board.workspace.name,
    workspaceColor: card.column.board.workspace.color,
    workspaceSlug: card.column.board.workspace.slug,
    priority: card.priority as Priority,
    dueDate: card.dueDate ? card.dueDate.toISOString() : null,
    archivedAt: card.archivedAt ? card.archivedAt.toISOString() : null,
    isRecurring: card.isRecurring,
    recurringRule: card.recurringRule,
    recurringPaused: card.recurringPaused,
    assignees: card.assignees.map((a) => toUserLite(a.user)),
    labels: card.labels.map((cl) => ({
      id: cl.label.id,
      name: cl.label.name,
      color: cl.label.color,
    })),
    checklists: card.checklists.map((cl) => ({
      id: cl.id,
      title: cl.title,
      items: cl.items.map((it) => ({
        id: it.id,
        text: it.text,
        isCompleted: it.isCompleted,
        position: it.position,
      })),
    })),
    activities: card.activities.map((a) => ({
      id: a.id,
      action: a.action,
      createdAt: a.createdAt.toISOString(),
      user: toUserLite(a.user),
    })),
    comments: card.comments.map((c) => ({
      id: c.id,
      content: c.content,
      createdAt: c.createdAt.toISOString(),
      user: toUserLite(c.user),
    })),
    attachments: card.attachments.map((a) => ({
      id: a.id,
      name: a.name,
      url: a.url,
      createdAt: a.createdAt.toISOString(),
    })),
    createdAt: card.createdAt.toISOString(),
    members: wsMembers.map((m) => toUserLite(m.user)),
    availableColumns: card.column.board.columns.map((c) => ({
      id: c.id,
      name: c.name,
    })),
    availableLabels: wsLabels.map((l) => ({
      id: l.id,
      name: l.name,
      color: l.color,
    })),
  };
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

// ——— Archive ———

// Archive a single card. Idempotent — archiving an already-archived card
// just rewrites the same timestamp.
export async function archiveCard(id: string, now: Date = new Date()) {
  return prisma.card.update({ where: { id }, data: { archivedAt: now } });
}

// Restore an archived card back onto its board, appended to the end of
// its column so it never collides with an existing position.
export async function restoreCard(id: string) {
  const card = await prisma.card.findUnique({
    where: { id },
    select: { columnId: true },
  });
  if (!card) return null;
  const last = await prisma.card.findFirst({
    where: { columnId: card.columnId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  return prisma.card.update({
    where: { id },
    data: { archivedAt: null, position: (last?.position ?? -1) + 1 },
  });
}

export interface ArchivedCardRow {
  id: string;
  title: string;
  priority: Priority;
  columnName: string;
  archivedAt: string; // ISO
  assignees: UserLite[];
}

// Archived cards for one board, newest-archived first. Scoped to the
// board's workspace membership, same guard as getBoardWithData.
export async function getArchivedCardsForBoard(
  boardId: string,
  userId: string,
): Promise<ArchivedCardRow[]> {
  const rows = await prisma.card.findMany({
    where: {
      archivedAt: { not: null },
      column: {
        boardId,
        board: { workspace: { members: { some: { userId } } } },
      },
    },
    orderBy: { archivedAt: "desc" },
    take: 200,
    select: {
      id: true,
      title: true,
      priority: true,
      archivedAt: true,
      column: { select: { name: true } },
      assignees: { select: { user: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    priority: r.priority as Priority,
    columnName: r.column.name,
    archivedAt: r.archivedAt!.toISOString(),
    assignees: r.assignees.map((a) => toUserLite(a.user)),
  }));
}

// Archive every live card in a column in one shot. Returns how many were
// archived (0 if the column was already empty of live cards).
export async function archiveAllInColumn(
  columnId: string,
  now: Date = new Date(),
): Promise<number> {
  const res = await prisma.card.updateMany({
    where: { columnId, archivedAt: null },
    data: { archivedAt: now },
  });
  return res.count;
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
