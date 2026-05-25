import type { NextRequest } from "next/server";
import { fail, forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { canEditBoard, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reorderColumns } from "@/lib/data/columns";

// POST /api/columns/reorder
// Body: { boardId: string, columnIds: string[] }
// Re-packs the columns of `boardId` into positions 0..N-1 in the given order.
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const boardId = typeof body.boardId === "string" ? body.boardId : "";
    const columnIds = Array.isArray(body.columnIds)
      ? body.columnIds.filter(
          (s: unknown): s is string => typeof s === "string",
        )
      : null;
    if (!boardId || !columnIds) {
      return fail("boardId and columnIds are required.");
    }

    const allowed = await canEditBoard(user.id, boardId);
    if (!allowed) return forbidden();

    // Sanity check — every supplied column must belong to this board.
    const found = await prisma.column.findMany({
      where: { id: { in: columnIds }, boardId },
      select: { id: true },
    });
    if (found.length !== columnIds.length) {
      return fail("One or more columns don't belong to this board.");
    }

    await reorderColumns(columnIds);
    return ok({ updated: columnIds.length });
  } catch (e) {
    return serverError(e);
  }
}
