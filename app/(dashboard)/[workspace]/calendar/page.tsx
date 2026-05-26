import { notFound, redirect } from "next/navigation";
import { CalendarView } from "@/components/calendar/CalendarView";
import { getCurrentUser } from "@/lib/auth";
import {
  getCardsWithDueDateByWorkspace,
  getQuickAddTargetForWorkspace,
} from "@/lib/data/cards";
import { getWorkspaceBySlug } from "@/lib/data/workspaces";

export default async function CalendarPage({
  params,
}: {
  params: { workspace: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const workspace = await getWorkspaceBySlug(params.workspace, user.id);
  if (!workspace) notFound();

  const [cards, quickAdd] = await Promise.all([
    getCardsWithDueDateByWorkspace(workspace.id),
    getQuickAddTargetForWorkspace(workspace.id),
  ]);

  return (
    <CalendarView
      cards={cards}
      quickAdd={quickAdd}
      workspaceName={workspace.name}
      workspaceColor={workspace.color}
    />
  );
}
