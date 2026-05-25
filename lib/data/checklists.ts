import { prisma } from "@/lib/prisma";

export async function createChecklist(opts: { cardId: string; title: string }) {
  return prisma.checklist.create({
    data: { cardId: opts.cardId, title: opts.title },
  });
}

export async function updateChecklist(id: string, opts: { title?: string }) {
  return prisma.checklist.update({ where: { id }, data: opts });
}

export async function deleteChecklist(id: string) {
  return prisma.$transaction([
    prisma.checklistItem.deleteMany({ where: { checklistId: id } }),
    prisma.checklist.delete({ where: { id } }),
  ]);
}

export async function createChecklistItem(opts: {
  checklistId: string;
  text: string;
}) {
  const last = await prisma.checklistItem.findFirst({
    where: { checklistId: opts.checklistId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const position = (last?.position ?? -1) + 1;
  return prisma.checklistItem.create({
    data: {
      text: opts.text,
      checklistId: opts.checklistId,
      position,
    },
  });
}

export async function updateChecklistItem(
  id: string,
  opts: { text?: string; isCompleted?: boolean },
) {
  return prisma.checklistItem.update({ where: { id }, data: opts });
}

export async function deleteChecklistItem(id: string) {
  return prisma.checklistItem.delete({ where: { id } });
}
