"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ScratchpadFAB } from "@/components/notes/ScratchpadFAB";
import { apiGet } from "@/lib/api-client";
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
  // Unread count drives the bell badge. Seeded on mount and refreshed
  // when the dropdown reports a change.
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(async () => {
    const res = await apiGet<{ unreadCount: number }>("/api/notifications");
    if (res.data) setUnreadCount(res.data.unreadCount);
  }, []);

  useEffect(() => {
    void refreshUnread();
  }, [refreshUnread]);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar user={user} workspaces={workspaces} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <TopBar
          user={user}
          unreadCount={unreadCount}
          onBellClick={() => setNotifOpen((v) => !v)}
        />

        <div className="flex-1 min-h-0 flex flex-col pb-[60px] md:pb-0">
          {children}
        </div>

        {notifOpen && (
          <NotificationsDropdown
            onClose={() => setNotifOpen(false)}
            onUnreadCountChange={setUnreadCount}
          />
        )}
      </div>

      <MobileNav
        user={user}
        workspaces={workspaces}
        unreadCount={unreadCount}
        onNotifClick={() => setNotifOpen(true)}
      />

      <ScratchpadFAB workspaces={workspaces} />
    </div>
  );
}
