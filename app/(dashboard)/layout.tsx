import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardChrome } from "@/components/layout/DashboardChrome";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <DashboardChrome
      user={{ id: user.id, name: user.name, email: user.email }}
    >
      {children}
    </DashboardChrome>
  );
}
