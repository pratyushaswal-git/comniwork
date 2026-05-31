"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { signOut } from "@/app/(auth)/actions";
import { I, type IconComponent } from "@/components/icons";
import { CreateWorkspaceButton } from "@/components/layout/CreateWorkspaceButton";
import { Avatar } from "@/components/ui/Avatar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Workspace } from "@/components/ui/Workspace";
import { avatarColor } from "@/lib/utils";
import type { WorkspaceLite } from "@/lib/data/workspaces";
import type { ChromeUser } from "@/types";

interface NavTabProps {
  icon: IconComponent;
  label: string;
  active?: boolean;
  badge?: boolean;
  href?: string;
  onClick?: () => void;
}

function NavTab({ icon: Icon, label, active, badge, href, onClick }: NavTabProps) {
  const cls = `flex flex-col items-center gap-1 px-2 py-1.5 flex-1 relative ${
    active ? "text-indigo-600" : "text-ink-500"
  }`;
  const inner: ReactNode = (
    <>
      <div className="relative">
        <Icon size={20} />
        {badge && (
          <span className="absolute -top-0.5 -right-1.5 bg-rose-500 w-2 h-2 rounded-full ring-2 ring-white" />
        )}
      </div>
      <span className="text-[10px] font-semibold">{label}</span>
      {active && (
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-indigo-600 rounded-full" />
      )}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function MobileNav({
  user,
  workspaces,
  onNotifClick,
  unreadCount,
}: {
  user: ChromeUser;
  workspaces: WorkspaceLite[];
  onNotifClick: () => void;
  unreadCount: number;
}) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const slugFromPath = pathname.split("/")[1];
  const activeWorkspace =
    workspaces.find((w) => w.slug === slugFromPath) ?? workspaces[0] ?? null;
  const wsSlug = activeWorkspace?.slug;

  const member = {
    id: user.id,
    name: user.name,
    email: user.email,
    color: avatarColor(user.id),
  };

  return (
    <>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-ink-200 flex items-stretch justify-around pb-5 pt-1.5 shadow-softUp">
        <NavTab
          icon={I.Home}
          label="Home"
          href="/dashboard"
          active={pathname === "/dashboard"}
        />
        <NavTab
          icon={I.Board}
          label="Boards"
          href={wsSlug ? `/${wsSlug}/boards` : "#"}
          active={pathname.includes("/boards")}
        />
        <NavTab
          icon={I.Notes}
          label="Notes"
          href={wsSlug ? `/${wsSlug}/notes` : "#"}
          active={pathname.includes("/notes")}
        />
        <NavTab
          icon={I.Bell}
          label="Notifs"
          badge={unreadCount > 0}
          onClick={onNotifClick}
        />
        <NavTab
          icon={I.User}
          label="Profile"
          onClick={() => setProfileOpen(true)}
          active={profileOpen}
        />
      </nav>

      {profileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setProfileOpen(false)}
        >
          <div
            className="absolute bottom-0 inset-x-0 bg-surface rounded-t-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-ink-100">
              <Avatar member={member} size={44} />
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-bold tracking-tight truncate">
                  {user.name}
                </div>
                <div className="text-[12px] text-ink-500 truncate">
                  {user.email}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="p-1.5 text-ink-500 hover:bg-ink-100 rounded-md"
                aria-label="Close"
              >
                <I.X size={16} />
              </button>
            </div>
            <div className="py-1.5">
              {/* Workspace switcher — the only way to change workspace on
                  mobile (the desktop sidebar switcher is hidden < md). */}
              <div className="px-5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-ink-400">
                Workspace
              </div>
              <div className="max-h-[40vh] overflow-y-auto">
                {workspaces.map((w) => {
                  const isActive = w.slug === wsSlug;
                  return (
                    <Link
                      key={w.id}
                      href={`/${w.slug}/boards`}
                      onClick={() => setProfileOpen(false)}
                      className={`w-full flex items-center gap-3 px-5 py-2.5 text-[14px] ${
                        isActive
                          ? "bg-indigo-600/10 text-indigo-700 font-semibold"
                          : "text-ink-700 hover:bg-ink-50"
                      }`}
                    >
                      <Workspace name={w.name} size={24} color={w.color} />
                      <span className="flex-1 truncate">{w.name}</span>
                      {isActive && <I.Check size={16} className="text-indigo-600" />}
                    </Link>
                  );
                })}
              </div>
              <CreateWorkspaceButton
                className="w-full flex items-center gap-3 px-5 py-2.5 text-[14px] text-indigo-600 hover:bg-ink-50"
                onCreated={() => setProfileOpen(false)}
              >
                <I.Plus size={16} /> New workspace
              </CreateWorkspaceButton>

              <div className="my-1 border-t border-ink-100" />

              {wsSlug && (
                <Link
                  href={`/${wsSlug}/settings`}
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-3 px-5 py-3 text-[14px] text-ink-700 hover:bg-ink-50"
                >
                  <I.Settings size={16} className="text-ink-500" /> Workspace
                  settings
                </Link>
              )}
              <Link
                href={wsSlug ? `/${wsSlug}/recurring` : "#"}
                onClick={() => setProfileOpen(false)}
                className="w-full flex items-center gap-3 px-5 py-3 text-[14px] text-ink-700 hover:bg-ink-50"
              >
                <I.Repeat size={16} className="text-ink-500" /> Recurring tasks
              </Link>
              <Link
                href={wsSlug ? `/${wsSlug}/calendar` : "#"}
                onClick={() => setProfileOpen(false)}
                className="w-full flex items-center gap-3 px-5 py-3 text-[14px] text-ink-700 hover:bg-ink-50"
              >
                <I.Calendar size={16} className="text-ink-500" /> Calendar
              </Link>
              <div className="my-1 border-t border-ink-100" />
              <ThemeToggle
                className="gap-3 px-5 py-3 text-[14px] text-ink-700"
                onChange={() => setProfileOpen(false)}
              />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  void signOut();
                }}
                className="w-full flex items-center gap-3 px-5 py-3 text-[14px] text-rose-600 hover:bg-rose-50"
              >
                <I.LogOut size={16} /> Log out
              </button>
            </div>
            <div className="h-5" />
          </div>
        </div>
      )}
    </>
  );
}
