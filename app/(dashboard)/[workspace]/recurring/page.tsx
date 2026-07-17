import { notFound, redirect } from "next/navigation";
import { I } from "@/components/icons";
import { Workspace } from "@/components/ui/Workspace";
import { RecurringList } from "@/components/recurring/RecurringList";
import { getCurrentUser } from "@/lib/auth";
import { getRecurringCardsByWorkspace } from "@/lib/data/cards";
import { getWorkspaceBySlug } from "@/lib/data/workspaces";

export default async function RecurringPage({
  params,
}: {
  params: { workspace: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const ws = await getWorkspaceBySlug(params.workspace, user.id);
  if (!ws) notFound();

  const rows = await getRecurringCardsByWorkspace(ws.id);
  const counts = {
    all: rows.length,
    active: rows.filter((r) => !r.recurringPaused).length,
    paused: rows.filter((r) => r.recurringPaused).length,
  };

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-7">
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12px] text-ink-500 mb-1">
              <Workspace name={ws.name} size={14} color={ws.color} />
              {ws.name}
            </div>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight inline-flex items-center gap-3 flex-wrap">
              Recurring Tasks
              <span className="text-[12px] font-semibold text-indigo-600 bg-indigo-600/10 rounded-md px-2 py-1">
                {counts.active} active
              </span>
            </h1>
            <p className="text-sm text-ink-500 mt-1">
              Each task keeps exactly one live copy on its board. Once that
              copy is archived, the next one appears on schedule.
            </p>
          </div>
          <div className="text-[11px] text-ink-500 flex items-center gap-1.5">
            <I.Clock size={12} />
            Scheduler runs daily at 06:00 UTC
          </div>
        </div>

        <RecurringList rows={rows} counts={counts} />
      </div>
    </main>
  );
}
