import { notFound, redirect } from "next/navigation";
import { Board } from "@/components/kanban/Board";
import { getCurrentUser } from "@/lib/auth";
import { getBoardWithData } from "@/lib/data/boards";
import { getWorkspaceMembers } from "@/lib/data/workspaces";

export default async function BoardPage({
  params,
}: {
  params: { workspace: string; boardId: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const board = await getBoardWithData(params.boardId, user.id);
  if (!board) notFound();
  if (board.workspaceSlug !== params.workspace) notFound();

  const members = await getWorkspaceMembers(board.workspaceId);

  return <Board board={board} members={members} />;
}
