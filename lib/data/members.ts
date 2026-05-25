import { prisma } from "@/lib/prisma";

export async function addMemberByEmail(workspaceId: string, email: string) {
  const cleaned = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: cleaned } });
  if (!user) {
    throw new Error(
      "No Comniwork account with that email — they need to sign up first.",
    );
  }
  const existing = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId: user.id, workspaceId } },
  });
  if (existing) return existing;
  return prisma.workspaceMember.create({
    data: { userId: user.id, workspaceId },
  });
}

export async function removeMember(workspaceId: string, userId: string) {
  return prisma.workspaceMember.delete({
    where: { userId_workspaceId: { userId, workspaceId } },
  });
}
