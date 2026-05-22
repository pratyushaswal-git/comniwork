"use client";

import { useState, type ReactNode } from "react";
import type { ChromeUser } from "@/types";
import { MobileNav } from "./MobileNav";
import { NotificationsDropdown } from "./NotificationsDropdown";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function DashboardChrome({
  user,
  children,
}: {
  user: ChromeUser;
  children: ReactNode;
}) {
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar user={user} onNotifClick={() => setNotifOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <TopBar user={user} onBellClick={() => setNotifOpen((v) => !v)} />

        <div className="flex-1 min-h-0 flex flex-col pb-[60px] md:pb-0">
          {children}
        </div>

        {notifOpen && (
          <NotificationsDropdown onClose={() => setNotifOpen(false)} />
        )}
      </div>

      <MobileNav onNotifClick={() => setNotifOpen(true)} />
    </div>
  );
}
