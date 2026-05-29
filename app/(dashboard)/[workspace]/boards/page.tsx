import { notFound, redirect } from "next/navigation";
import { NewBoardButton } from "@/components/actions/NewBoardButton";
import { BoardCard } from "@/components/boards/BoardCard";
import { I } from "@/components/icons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Workspace } from "@/components/ui/Workspace";
import { getCurrentUser } from "@/lib/auth";
import { getBoardsByWorkspace } from "@/lib/data/boards";
import { getWorkspaceBySlug } from "@/lib/data/workspaces";

export default async function BoardsListPage({
  params,
}: {
  params: { workspace: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const ws = await getWorkspaceBySlug(params.workspace, user.id);
  if (!ws) notFound();

  const boards = await getBoardsByWorkspace(ws.id);

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12px] text-ink-500 mb-1">
              <Workspace name={ws.name} size={14} color={ws.color} /> {ws.name}
            </div>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight">
              Boards
            </h1>
            <p className="text-sm text-ink-500 mt-1">
              {boards.length} board{boards.length === 1 ? "" : "s"} in this
              workspace
            </p>
          </div>
          <NewBoardButton workspaceId={ws.id} workspaceSlug={ws.slug} />
        </div>

        {boards.length === 0 ? (
          <EmptyState
            className="mt-8"
            icon={<I.Board size={20} />}
            title="No boards yet"
            description="Create your first board to start organising work into columns and cards."
            action={<NewBoardButton workspaceId={ws.id} workspaceSlug={ws.slug} />}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
            {boards.map((b) => (
              <BoardCard
                key={b.id}
                id={b.id}
                name={b.name}
                description={b.description}
                href={`/${ws.slug}/boards/${b.id}`}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
