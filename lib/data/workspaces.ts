import { prisma } from "@/lib/prisma";
import { toUserLite, type UserLite } from "./view-models";

export interface WorkspaceLite {
  id: string;
  name: string;
  slug: string;
  color: string;
}

// All workspaces the user belongs to, oldest first.
export async function getUserWorkspaces(userId: string): Promise<WorkspaceLite[]> {
  const rows = await prisma.workspace.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, slug: true, color: true },
  });
  return rows;
}

// A workspace by slug — only if the user is a member.
export async function getWorkspaceBySlug(slug: string, userId: string) {
  return prisma.workspace.findFirst({
    where: { slug, members: { some: { userId } } },
  });
}

// All members of a workspace (as UserLite, for avatar stacks).
export async function getWorkspaceMembers(
  workspaceId: string,
): Promise<UserLite[]> {
  const rows = await prisma.workspaceMember.findMany({
    where: { workspaceId },
    include: { user: true },
    orderBy: { joinedAt: "asc" },
  });
  return rows.map((m) => toUserLite(m.user));
}
