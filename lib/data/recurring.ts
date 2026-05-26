import type { Card } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logActivity } from "./activity";

// Recurrence rules supported per CLAUDE.md spec.
export const RECURRING_RULES = [
  "DAILY",
  "EVERY_MONDAY",
  "WEEKLY",
  "BIWEEKLY",
  "MONTHLY",
  "FIRST_OF_MONTH",
] as const;
export type RecurringRule = (typeof RECURRING_RULES)[number];

// Zero out time-of-day so date-only comparisons are reliable.
function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

// How many whole days from `from` (start-of-day) to `to` (start-of-day).
function dayDiff(from: Date, to: Date): number {
  return Math.round(
    (startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000,
  );
}

// Decide whether a recurring card is due for a fresh spawn "now".
// Rules:
//  - DAILY            — every calendar day
//  - EVERY_MONDAY     — every Monday
//  - WEEKLY           — same weekday as createdAt (or lastRecurredAt)
//  - BIWEEKLY         — every 14 days from anchor
//  - MONTHLY          — same day-of-month as anchor
//  - FIRST_OF_MONTH   — 1st of every month
//
// `anchor` is `lastRecurredAt` if set, otherwise `createdAt` — gives the
// scheduler a meaningful "previous spawn" reference. Card hasn't ever
// spawned a copy on day(now) is the duplicate guard the caller relies on,
// but for cadences like WEEKLY we additionally require enough days have
// elapsed since the anchor.
export function recurringIsDue(
  rule: string | null,
  anchor: Date,
  now: Date = new Date(),
): boolean {
  if (!rule) return false;
  const today = startOfDay(now);
  const anchorDay = startOfDay(anchor);
  if (today.getTime() === anchorDay.getTime()) {
    // Already spawned today (or template just created today) — never
    // double-spawn within a calendar day.
    return false;
  }
  const dow = today.getDay(); // 0=Sun … 6=Sat
  const dom = today.getDate();

  switch (rule) {
    case "DAILY":
      return true;
    case "EVERY_MONDAY":
      return dow === 1;
    case "WEEKLY":
      return dayDiff(anchorDay, today) >= 7;
    case "BIWEEKLY":
      return dayDiff(anchorDay, today) >= 14;
    case "MONTHLY":
      // Same day-of-month as the anchor, OR a 30+ day gap if the anchor
      // day-of-month doesn't exist in this month.
      return dom === anchorDay.getDate() || dayDiff(anchorDay, today) >= 30;
    case "FIRST_OF_MONTH":
      return dom === 1;
    default:
      return false;
  }
}

// Spawn a fresh copy of a recurring template card. Returns the new card row.
//
// Destination column: the template's board's column literally named "To Do",
// case-insensitive; if no such column exists we fall back to the template's
// current column. Same assignees, same labels, copied description,
// priority, and a snapshot of checklists (items reset to incomplete). The
// new card is appended (highest position + 1) and the template's
// `lastRecurredAt` is bumped to now in the same transaction.
export async function spawnRecurringCard(
  templateId: string,
  now: Date = new Date(),
): Promise<Card | null> {
  const template = await prisma.card.findUnique({
    where: { id: templateId },
    include: {
      assignees: true,
      labels: true,
      checklists: { include: { items: true } },
      column: {
        select: {
          boardId: true,
          board: {
            select: {
              columns: {
                select: { id: true, name: true },
                orderBy: { position: "asc" },
              },
            },
          },
        },
      },
    },
  });
  if (!template) return null;

  const cols = template.column.board.columns;
  const destCol =
    cols.find((c) => c.name.toLowerCase() === "to do") ??
    cols.find((c) => c.id === template.columnId);
  if (!destCol) return null;

  const lastInDest = await prisma.card.findFirst({
    where: { columnId: destCol.id },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const position = (lastInDest?.position ?? -1) + 1;

  const [created] = await prisma.$transaction([
    prisma.card.create({
      data: {
        title: template.title,
        description: template.description,
        priority: template.priority,
        columnId: destCol.id,
        position,
        // The fresh copy is NOT itself recurring — it's a one-off spawn.
        isRecurring: false,
        recurringRule: null,
        recurringPaused: false,
        // Carry forward assignees + labels.
        assignees: template.assignees.length
          ? {
              create: template.assignees.map((a) => ({ userId: a.userId })),
            }
          : undefined,
        labels: template.labels.length
          ? {
              create: template.labels.map((l) => ({ labelId: l.labelId })),
            }
          : undefined,
        // Clone checklists; items reset to incomplete and re-numbered.
        checklists: template.checklists.length
          ? {
              create: template.checklists.map((cl) => ({
                title: cl.title,
                items: cl.items.length
                  ? {
                      create: cl.items.map((it, i) => ({
                        text: it.text,
                        isCompleted: false,
                        position: i,
                      })),
                    }
                  : undefined,
              })),
            }
          : undefined,
      },
    }),
    prisma.card.update({
      where: { id: templateId },
      data: { lastRecurredAt: now },
    }),
  ]);

  // Activity row on the new spawn. The scheduler has no signed-in user, so
  // we attribute the action to the template's first assignee (the most
  // meaningful actor). If the template has no assignees, fall back to any
  // workspace member; if that also fails (unlikely), skip the log — the
  // helper is best-effort anyway.
  const actorId =
    template.assignees[0]?.userId ?? (await firstWorkspaceMember(templateId));
  if (actorId) {
    await logActivity({
      cardId: created.id,
      userId: actorId,
      action: "created by recurring schedule",
    });
  }
  return created;
}

async function firstWorkspaceMember(
  templateCardId: string,
): Promise<string | null> {
  const row = await prisma.card.findUnique({
    where: { id: templateCardId },
    select: {
      column: {
        select: {
          board: {
            select: {
              workspace: {
                select: {
                  members: {
                    select: { userId: true },
                    orderBy: { joinedAt: "asc" },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      },
    },
  });
  return row?.column.board.workspace.members[0]?.userId ?? null;
}

// Walk every active recurring card across the system and spawn any that
// are due. Returns a summary the caller can log / show in the UI.
export interface RunSummary {
  evaluated: number;
  spawned: number;
  spawnedIds: string[];
}

export async function runRecurringScheduler(
  now: Date = new Date(),
): Promise<RunSummary> {
  const templates = await prisma.card.findMany({
    where: {
      isRecurring: true,
      recurringPaused: false,
      recurringRule: { not: null },
    },
    select: {
      id: true,
      recurringRule: true,
      lastRecurredAt: true,
      createdAt: true,
    },
  });

  const spawnedIds: string[] = [];
  for (const t of templates) {
    const anchor = t.lastRecurredAt ?? t.createdAt;
    if (recurringIsDue(t.recurringRule, anchor, now)) {
      const created = await spawnRecurringCard(t.id, now);
      if (created) spawnedIds.push(created.id);
    }
  }
  return {
    evaluated: templates.length,
    spawned: spawnedIds.length,
    spawnedIds,
  };
}
