import { notFound, redirect } from "next/navigation";
import { NotesWorkspace } from "@/components/notes/NotesWorkspace";
import { getCurrentUser } from "@/lib/auth";
import { getNotesByWorkspace } from "@/lib/data/notes";
import { getWorkspaceBySlug } from "@/lib/data/workspaces";

export default async function NotesPage({
  params,
  searchParams,
}: {
  params: { workspace: string };
  searchParams: { id?: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const ws = await getWorkspaceBySlug(params.workspace, user.id);
  if (!ws) notFound();

  const notes = await getNotesByWorkspace(ws.id);

  return (
    <NotesWorkspace
      workspaceId={ws.id}
      workspaceSlug={ws.slug}
      workspaceName={ws.name}
      workspaceColor={ws.color}
      initialNotes={notes}
      initialSelectedId={searchParams.id ?? null}
    />
  );
}
