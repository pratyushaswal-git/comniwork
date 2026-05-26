import { prisma } from "@/lib/prisma";

export async function createAttachment(opts: {
  cardId: string;
  name: string;
  url: string;
}) {
  return prisma.attachment.create({
    data: {
      cardId: opts.cardId,
      name: opts.name,
      url: opts.url,
    },
  });
}

export async function deleteAttachmentRow(id: string) {
  return prisma.attachment.delete({ where: { id } });
}

export async function getAttachment(id: string) {
  return prisma.attachment.findUnique({ where: { id } });
}
