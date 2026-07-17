import { prisma } from "@/lib/prisma";
import { CARD_INCLUDE, toCardView, type CardView } from "./view-models";

export interface BoardSummary {
  id: string;
  name: string;
  description: string | null;
  position: number;
}

export interface BoardColumnWithCards {
  id: string;
  name: string;
  color: string;
  position: number;
  cards: CardView[];
}

export interface BoardWithData {
  id: string;
  name: string;
  description: string | null;
  autoArchiveDoneDays: number;
  workspaceId: string;
  workspaceName: string;
  workspaceSlug: string;
  columns: BoardColumnWithCards[];
}

// All boards in a workspace.
export async function getBoardsByWorkspace(
  workspaceId: string,
): Promise<BoardSummary[]> {
  return prisma.board.findMany({
    where: { workspaceId },
    orderBy: { position: "asc" },
    select: { id: true, name: true, description: true, position: true },
  });
}

// Find the first board in the workspace (used for sidebar "Boards" link).
export async function getFirstBoard(
  workspaceId: string,
): Promise<BoardSummary | null> {
  return prisma.board.findFirst({
    where: { workspaceId },
    orderBy: { position: "asc" },
    select: { id: true, name: true, description: true, position: true },
  });
}

// Load a board fully — columns + cards (each with their relations) —
// in a single query. Returns null if the user isn't a member of the board's
// workspace.
export async function getBoardWithData(
  boardId: string,
  userId: string,
): Promise<BoardWithData | null> {
  const board = await prisma.board.findFirst({
    where: {
      id: boardId,
      workspace: { members: { some: { userId } } },
    },
    include: {
      workspace: { select: { id: true, name: true, slug: true } },
      columns: {
        orderBy: { position: "asc" },
        include: {
          cards: {
            where: { archivedAt: null },
            include: CARD_INCLUDE,
            orderBy: { position: "asc" },
          },
        },
      },
    },
  });
  if (!board) return null;

  return {
    id: board.id,
    name: board.name,
    description: board.description,
    autoArchiveDoneDays: board.autoArchiveDoneDays,
    workspaceId: board.workspace.id,
    workspaceName: board.workspace.name,
    workspaceSlug: board.workspace.slug,
    columns: board.columns.map((c) => ({
      id: c.id,
      name: c.name,
      color: c.color,
      position: c.position,
      cards: c.cards.map(toCardView),
    })),
  };
}

// Lightweight catalog of every board → card title pair in a workspace,
// used by the note editor's "Link to card" picker.
export interface CardCatalogEntry {
  id: string;
  title: string;
  columnName: string;
}
export interface BoardCatalog {
  id: string;
  name: string;
  cards: CardCatalogEntry[];
}

export async function getBoardCardCatalog(
  workspaceId: string,
): Promise<BoardCatalog[]> {
  const boards = await prisma.board.findMany({
    where: { workspaceId },
    orderBy: { position: "asc" },
    select: {
      id: true,
      name: true,
      columns: {
        orderBy: { position: "asc" },
        select: {
          name: true,
          cards: {
            where: { archivedAt: null },
            orderBy: { position: "asc" },
            select: { id: true, title: true },
          },
        },
      },
    },
  });
  return boards.map((b) => ({
    id: b.id,
    name: b.name,
    cards: b.columns.flatMap((col) =>
      col.cards.map((c) => ({
        id: c.id,
        title: c.title,
        columnName: col.name,
      })),
    ),
  }));
}

// ——— Mutations ———

const DEFAULT_COLUMNS = ["Backlog", "To Do", "In Progress", "Review", "Done"];

export async function createBoard(opts: {
  workspaceId: string;
  name: string;
  description?: string | null;
}) {
  const last = await prisma.board.findFirst({
    where: { workspaceId: opts.workspaceId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const position = (last?.position ?? -1) + 1;
  return prisma.board.create({
    data: {
      name: opts.name,
      description: opts.description ?? null,
      position,
      workspaceId: opts.workspaceId,
      columns: {
        create: DEFAULT_COLUMNS.map((name, i) => ({ name, position: i })),
      },
    },
  });
}

export async function updateBoard(
  id: string,
  opts: {
    name?: string;
    description?: string | null;
    autoArchiveDoneDays?: number;
  },
) {
  return prisma.board.update({ where: { id }, data: opts });
}

// Cascade-delete a board: every card under every column (with all card
// children), then columns, then the board itself. Single transaction.
// Comniwork's schema has no onDelete: Cascade declarations — we tear
// children down explicitly.
export async function deleteBoard(id: string) {
  const columns = await prisma.column.findMany({
    where: { boardId: id },
    select: { id: true },
  });
  const columnIds = columns.map((c) => c.id);
  const cards = columnIds.length
    ? await prisma.card.findMany({
        where: { columnId: { in: columnIds } },
        select: { id: true },
      })
    : [];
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
    ...(columnIds.length
      ? [prisma.column.deleteMany({ where: { id: { in: columnIds } } })]
      : []),
    prisma.board.delete({ where: { id } }),
  ]);
}
