import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { I } from "@/components/icons";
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
          <button className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg px-3.5 py-2 shadow-card">
            <I.Plus size={16} /> New Board
          </button>
        </div>

        {boards.length === 0 ? (
          <div className="mt-8 bg-white border border-ink-200 rounded-xl shadow-card p-10 text-center">
            <div className="w-12 h-12 rounded-full bg-ink-100 inline-flex items-center justify-center text-ink-400 mb-3">
              <I.Board size={20} />
            </div>
            <h2 className="text-base font-semibold text-ink-900">
              No boards yet
            </h2>
            <p className="text-sm text-ink-500 mt-1">
              Create your first board to start organising work.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-7">
            {boards.map((b) => (
              <Link
                key={b.id}
                href={`/${ws.slug}/boards/${b.id}`}
                className="kcard bg-white border border-ink-200 rounded-xl p-5 shadow-card transition group"
              >
                <div className="flex items-center gap-2 text-ink-400 mb-3">
                  <I.Board size={18} />
                </div>
                <h2 className="text-[16px] font-semibold text-ink-900 group-hover:text-indigo-600 transition">
                  {b.name}
                </h2>
                {b.description && (
                  <p className="text-[13px] text-ink-500 mt-1 clamp-2">
                    {b.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
