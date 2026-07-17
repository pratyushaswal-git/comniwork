import { prisma } from "@/lib/prisma";

export interface ArchiveSweepSummary {
  archived: number;
  archivedIds: string[];
}

// A column counts as "done" by name, matching the convention already used
// in lib/data/notifications.ts (`column: { name: { not: "Done" } }`).
function isDoneName(name: string): boolean {
  return name.trim().toLowerCase() === "done";
}

// Archive cards that have sat in a Done column longer than their board's
// `autoArchiveDoneDays` (0 = disabled for that board).
//
// Special case: a recurring CARRIER card sitting in Done is archived on the
// next sweep regardless of the day threshold. Rationale: the next occurrence
// of a recurring task can only appear once the current one is archived
// (see lib/data/recurring.ts), so making a DAILY task wait 14 days in Done
// before its next instance appears would break the feature. Finishing a
// recurring task retires that instance the next morning.
export async function runArchiveSweep(
  now: Date = new Date(),
): Promise<ArchiveSweepSummary> {
  const boards = await prisma.board.findMany({
    select: {
      autoArchiveDoneDays: true,
      columns: { select: { id: true, name: true } },
    },
  });

  const archivedIds: string[] = [];

  for (const board of boards) {
    const doneColumnIds = board.columns
      .filter((c) => isDoneName(c.name))
      .map((c) => c.id);
    if (doneColumnIds.length === 0) continue;

    // Recurring carriers in Done — archive immediately, ignore the threshold.
    const carriers = await prisma.card.findMany({
      where: {
        columnId: { in: doneColumnIds },
        archivedAt: null,
        isRecurring: true,
      },
      select: { id: true },
    });
    archivedIds.push(...carriers.map((c) => c.id));

    if (board.autoArchiveDoneDays > 0) {
      const cutoff = new Date(
        now.getTime() - board.autoArchiveDoneDays * 86_400_000,
      );
      const stale = await prisma.card.findMany({
        where: {
          columnId: { in: doneColumnIds },
          archivedAt: null,
          isRecurring: false,
          updatedAt: { lt: cutoff },
        },
        select: { id: true },
      });
      archivedIds.push(...stale.map((c) => c.id));
    }
  }

  if (archivedIds.length) {
    await prisma.card.updateMany({
      where: { id: { in: archivedIds } },
      data: { archivedAt: now },
    });
  }
  return { archived: archivedIds.length, archivedIds };
}
