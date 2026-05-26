"use client";

import { useState, type ReactNode } from "react";
import { ScratchpadFAB } from "@/components/notes/ScratchpadFAB";
import type { WorkspaceLite } from "@/lib/data/workspaces";
import type { ChromeUser } from "@/types";
import { MobileNav } from "./MobileNav";
import { NotificationsDropdown } from "./NotificationsDropdown";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function DashboardChrome({
  user,
  workspaces,
  children,
}: {
  user: ChromeUser;
  workspaces: WorkspaceLite[];
  children: ReactNode;
}) {
  // Notifications are reached from the top-bar bell only; the sidebar
  // entry was removed because it was disruptive on every nav click.
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar user={user} workspaces={workspaces} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <TopBar user={user} onBellClick={() => setNotifOpen((v) => !v)} />

        <div className="flex-1 min-h-0 flex flex-col pb-[60px] md:pb-0">
          {children}
        </div>

        {notifOpen && (
          <NotificationsDropdown onClose={() => setNotifOpen(false)} />
        )}
      </div>

      <MobileNav
        workspaces={workspaces}
        onNotifClick={() => setNotifOpen(true)}
      />

      <ScratchpadFAB workspaces={workspaces} />
    </div>
  );
}
