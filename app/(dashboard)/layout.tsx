import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardChrome } from "@/components/layout/DashboardChrome";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { getCurrentUser } from "@/lib/auth";
import { getUserWorkspaces } from "@/lib/data/workspaces";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const workspaces = await getUserWorkspaces(user.id);

  return (
    <DialogProvider>
      <DashboardChrome
        user={{ id: user.id, name: user.name, email: user.email }}
        workspaces={workspaces}
      >
        {children}
      </DashboardChrome>
    </DialogProvider>
  );
}
