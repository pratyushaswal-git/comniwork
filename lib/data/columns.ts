import { prisma } from "@/lib/prisma";

export async function createColumn(opts: {
  boardId: string;
  name: string;
  color?: string;
}) {
  const last = await prisma.column.findFirst({
    where: { boardId: opts.boardId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const position = (last?.position ?? -1) + 1;
  return prisma.column.create({
    data: {
      name: opts.name,
      boardId: opts.boardId,
      color: opts.color ?? "#E2E8F0",
      position,
    },
  });
}

export async function updateColumn(
  id: string,
  opts: { name?: string; color?: string; position?: number },
) {
  return prisma.column.update({ where: { id }, data: opts });
}

// Cascade-delete a column: every card under it (with all card children),
// then the column itself. Single transaction. Comniwork's schema has no
// onDelete: Cascade declarations — we tear children down explicitly.
export async function deleteColumn(id: string) {
  const cards = await prisma.card.findMany({
    where: { columnId: id },
    select: { id: true },
  });
  const cardIds = cards.map((c) => c.id);
  await prisma.$transaction([
    ...(cardIds.length
      ? [
          prisma.checklistItem.deleteMany({
            where: { checklist: { cardId: { in: cardIds } } },
          }),
          prisma.checklist.deleteMany({ where: { cardId: { in: cardIds } } }),
          prisma.cardAssignee.deleteMany({
            where: { cardId: { in: cardIds } },
          }),
          prisma.cardLabel.deleteMany({ where: { cardId: { in: cardIds } } }),
          prisma.comment.deleteMany({ where: { cardId: { in: cardIds } } }),
          prisma.attachment.deleteMany({ where: { cardId: { in: cardIds } } }),
          prisma.activity.deleteMany({ where: { cardId: { in: cardIds } } }),
          prisma.card.deleteMany({ where: { id: { in: cardIds } } }),
        ]
      : []),
    prisma.column.delete({ where: { id } }),
  ]);
}

// Re-pack column positions 0..N-1 in the given order. All columns must
// belong to the same board (the API enforces that via canEditBoard).
export async function reorderColumns(columnIds: string[]) {
  if (columnIds.length === 0) return;
  await prisma.$transaction(
    columnIds.map((id, position) =>
      prisma.column.update({ where: { id }, data: { position } }),
    ),
  );
}
