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
