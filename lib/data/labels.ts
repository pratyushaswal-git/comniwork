import { prisma } from "@/lib/prisma";
import type { LabelView } from "./view-models";

export async function getWorkspaceLabels(
  workspaceId: string,
): Promise<LabelView[]> {
  const rows = await prisma.label.findMany({
    where: { workspaceId },
    orderBy: { name: "asc" },
  });
  return rows.map((l) => ({ id: l.id, name: l.name, color: l.color }));
}

export async function createLabel(opts: {
  workspaceId: string;
  name: string;
  color: string;
}) {
  return prisma.label.create({
    data: {
      workspaceId: opts.workspaceId,
      name: opts.name,
      color: opts.color,
    },
  });
}

export async function updateLabel(
  id: string,
  opts: { name?: string; color?: string },
) {
  return prisma.label.update({ where: { id }, data: opts });
}

export async function deleteLabel(id: string) {
  return prisma.$transaction([
    prisma.cardLabel.deleteMany({ where: { labelId: id } }),
    prisma.label.delete({ where: { id } }),
  ]);
}

// Replace a card's labels with the given set — diffed add/remove.
export async function setCardLabels(cardId: string, labelIds: string[]) {
  const existing = await prisma.cardLabel.findMany({
    where: { cardId },
    select: { labelId: true },
  });
  const existingIds = existing.map((e) => e.labelId);
  const existingSet = new Set(existingIds);
  const nextSet = new Set(labelIds);
  const toAdd = labelIds.filter((l) => !existingSet.has(l));
  const toRemove = existingIds.filter((l) => !nextSet.has(l));
  if (toAdd.length === 0 && toRemove.length === 0) return;
  await prisma.$transaction([
    ...(toRemove.length
      ? [
          prisma.cardLabel.deleteMany({
            where: { cardId, labelId: { in: toRemove } },
          }),
        ]
      : []),
    ...toAdd.map((labelId) =>
      prisma.cardLabel.create({ data: { cardId, labelId } }),
    ),
  ]);
}
