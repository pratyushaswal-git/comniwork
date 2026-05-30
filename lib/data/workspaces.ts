import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { toUserLite, type UserLite } from "./view-models";

export interface WorkspaceLite {
  id: string;
  name: string;
  slug: string;
  color: string;
}

// All workspaces the user belongs to, oldest first.
// React-cached so the layout + page in a single request share the result.
export const getUserWorkspaces = cache(
  async (userId: string): Promise<WorkspaceLite[]> => {
    const rows = await prisma.workspace.findMany({
      where: { members: { some: { userId } } },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, slug: true, color: true },
    });
    return rows;
  },
);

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

// ——— Mutations ———

function slugify(s: string): string {
  return (
    s
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "workspace"
  );
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = base;
  let n = 0;
  while (await prisma.workspace.findUnique({ where: { slug } })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
}

export async function createWorkspace(opts: {
  name: string;
  userId: string;
  color?: string;
}) {
  const slug = await uniqueSlug(slugify(opts.name));
  return prisma.workspace.create({
    data: {
      name: opts.name,
      slug,
      color: opts.color ?? "#4F46E5",
      members: { create: { userId: opts.userId } },
    },
  });
}

export async function updateWorkspace(
  id: string,
  opts: { name?: string; color?: string; icon?: string | null },
) {
  return prisma.workspace.update({ where: { id }, data: opts });
}

// Cascade-delete a workspace: notes, members, then every card + child row
// under every board, then the boards themselves. Wrapped in a transaction
// so a partial failure rolls back. Comniwork's schema has no
// onDelete: Cascade declarations — we tear children down explicitly.
export async function deleteWorkspace(id: string) {
  const boards = await prisma.board.findMany({
    where: { workspaceId: id },
    select: { id: true },
  });
  const boardIds = boards.map((b) => b.id);
  const columns = boardIds.length
    ? await prisma.column.findMany({
        where: { boardId: { in: boardIds } },
        select: { id: true },
      })
    : [];
  const columnIds = columns.map((c) => c.id);
  const cards = columnIds.length
    ? await prisma.card.findMany({
        where: { columnId: { in: columnIds } },
        select: { id: true },
      })
    : [];
  const cardIds = cards.map((c) => c.id);

  await prisma.$transaction([
    // Card children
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
          prisma.attachment.deleteMany({
            where: { cardId: { in: cardIds } },
          }),
          prisma.activity.deleteMany({ where: { cardId: { in: cardIds } } }),
          prisma.card.deleteMany({ where: { id: { in: cardIds } } }),
        ]
      : []),
    ...(columnIds.length
      ? [prisma.column.deleteMany({ where: { id: { in: columnIds } } })]
      : []),
    ...(boardIds.length
      ? [prisma.board.deleteMany({ where: { id: { in: boardIds } } })]
      : []),
    prisma.label.deleteMany({ where: { workspaceId: id } }),
    prisma.note.deleteMany({ where: { workspaceId: id } }),
    prisma.workspaceMember.deleteMany({ where: { workspaceId: id } }),
    // WorkspaceInvite rows (any status) FK the workspace with no cascade —
    // they must be removed or `workspace.delete` throws a FK violation.
    prisma.workspaceInvite.deleteMany({ where: { workspaceId: id } }),
    prisma.workspace.delete({ where: { id } }),
  ]);
}
