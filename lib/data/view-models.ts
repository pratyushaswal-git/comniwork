// View-models — the shapes UI components actually consume.
// Translates Prisma rows (with relations) into typed objects that
// pages and components can render without knowing about the database.

import type { Card as PCard, Label, User } from "@prisma/client";
import { avatarColor } from "@/lib/utils";
import type { DueState, Priority } from "@/types";

export interface UserLite {
  id: string;
  name: string;
  email?: string;
  color: string;
}

export interface LabelView {
  id: string;
  name: string;
  color: string;
}

export interface CardView {
  id: string;
  title: string;
  description: string | null;
  columnId: string;
  columnName: string;
  boardId: string;
  boardName: string;
  workspaceName: string;
  workspaceColor: string;
  workspaceSlug: string;
  position: number;
  priority: Priority;
  labels: LabelView[];
  isRecurring: boolean;
  recurringRule: string | null;
  recurringPaused: boolean;
  archivedAt: string | null;
  assignees: UserLite[];
  due: string;
  dueState: DueState;
  checklist: { done: number; total: number };
  comments: number;
  attachments: number;
}

export function toUserLite(u: Pick<User, "id" | "name" | "email">): UserLite {
  return { id: u.id, name: u.name, email: u.email, color: avatarColor(u.id) };
}

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function computeDueState(
  dueDate: Date | null,
  columnName: string,
): DueState {
  if (columnName.toLowerCase() === "done") return "done";
  if (!dueDate) return "normal";
  const t = startOfDay(new Date()).getTime();
  const d = startOfDay(dueDate).getTime();
  if (d < t) return "overdue";
  if (d === t) return "today";
  return "normal";
}

const DUE_FMT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

export function formatDue(dueDate: Date | null): string {
  if (!dueDate) return "—";
  const t = startOfDay(new Date()).getTime();
  const d = startOfDay(dueDate).getTime();
  if (d === t) return "Today";
  return DUE_FMT.format(dueDate);
}

interface CardForView extends PCard {
  column: {
    id: string;
    name: string;
    board: {
      id: string;
      name: string;
      workspace: { name: string; color: string; slug: string };
    };
  };
  labels: { label: Label }[];
  assignees: { user: User }[];
  checklists: { items: { isCompleted: boolean }[] }[];
  _count?: { comments: number; attachments: number };
}

export function toCardView(card: CardForView): CardView {
  const dueState = computeDueState(card.dueDate, card.column.name);
  const due = formatDue(card.dueDate);
  const labels: LabelView[] = card.labels.map((cl) => ({
    id: cl.label.id,
    name: cl.label.name,
    color: cl.label.color,
  }));
  const assignees = card.assignees.map((ca) => toUserLite(ca.user));
  let done = 0;
  let total = 0;
  for (const cl of card.checklists) {
    total += cl.items.length;
    done += cl.items.filter((i) => i.isCompleted).length;
  }
  const board = card.column.board;
  return {
    id: card.id,
    title: card.title,
    description: card.description,
    columnId: card.columnId,
    columnName: card.column.name,
    boardId: board.id,
    boardName: board.name,
    workspaceName: board.workspace.name,
    workspaceColor: board.workspace.color,
    workspaceSlug: board.workspace.slug,
    position: card.position,
    priority: card.priority as Priority,
    labels,
    isRecurring: card.isRecurring,
    recurringRule: card.recurringRule,
    recurringPaused: card.recurringPaused,
    archivedAt: card.archivedAt ? card.archivedAt.toISOString() : null,
    assignees,
    due,
    dueState,
    checklist: { done, total },
    comments: card._count?.comments ?? 0,
    attachments: card._count?.attachments ?? 0,
  };
}

// Shared Prisma `include` clause for cards — keeps queries consistent.
export const CARD_INCLUDE = {
  column: {
    select: {
      id: true,
      name: true,
      board: {
        select: {
          id: true,
          name: true,
          workspace: { select: { name: true, color: true, slug: true } },
        },
      },
    },
  },
  labels: { include: { label: true } },
  assignees: { include: { user: true } },
  checklists: { include: { items: true } },
  _count: { select: { comments: true, attachments: true } },
} as const;

// Per-column accent colour, by canonical name (used in headers).
const COLUMN_TINTS_BY_NAME: Record<string, string> = {
  Backlog: "#94A3B8",
  "To Do": "#3B82F6",
  "In Progress": "#F59E0B",
  Review: "#8B5CF6",
  Done: "#10B981",
};

export function columnTint(name: string, fallback = "#94A3B8"): string {
  return COLUMN_TINTS_BY_NAME[name] ?? fallback;
}
