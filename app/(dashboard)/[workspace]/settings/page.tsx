import { notFound, redirect } from "next/navigation";
import { WorkspaceSettings } from "@/components/settings/WorkspaceSettings";
import { getCurrentUser } from "@/lib/auth";
import {
  getWorkspaceBySlug,
  getWorkspaceMembers,
} from "@/lib/data/workspaces";

export default async function WorkspaceSettingsPage({
  params,
}: {
  params: { workspace: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const workspace = await getWorkspaceBySlug(params.workspace, user.id);
  if (!workspace) notFound();

  const members = await getWorkspaceMembers(workspace.id);

  return (
    <WorkspaceSettings
      workspace={{
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
        color: workspace.color,
        icon: workspace.icon ?? null,
      }}
      members={members}
      currentUserId={user.id}
    />
  );
}
