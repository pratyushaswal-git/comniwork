"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Workspace } from "@/components/ui/Workspace";
import { Wordmark } from "@/components/ui/Wordmark";
import { apiPost } from "@/lib/api-client";
import type { WorkspaceLite } from "@/lib/data/workspaces";
import { avatarColor } from "@/lib/utils";
import type { ChromeUser } from "@/types";

const NOTIF_COUNT = 3;

export function Sidebar({
  user,
  workspaces,
  onNotifClick,
}: {
  user: ChromeUser;
  workspaces: WorkspaceLite[];
  onNotifClick: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [creatingWs, setCreatingWs] = useState(false);

  async function handleNewWorkspace() {
    if (creatingWs) return;
    const name = window.prompt("Workspace name")?.trim();
    if (!name) return;
    setCreatingWs(true);
    const res = await apiPost<{ slug: string }>("/api/workspaces", { name });
    setCreatingWs(false);
    if (res.error || !res.data) {
      window.alert(res.error ?? "Failed to create workspace.");
      return;
    }
    router.push(`/${res.data.slug}/boards`);
    router.refresh();
  }
  const slugFromPath = pathname.split("/")[1];
  const activeWorkspace =
    workspaces.find((w) => w.slug === slugFromPath) ?? workspaces[0] ?? null;
  const wsSlug = activeWorkspace?.slug ?? null;

  const member = {
    id: user.id,
    name: user.name,
    email: user.email,
    color: avatarColor(user.id),
  };

  const wsLink = (path: string) => (wsSlug ? `/${wsSlug}${path}` : "#");

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: I.Home, href: "/dashboard" },
    { id: "boards", label: "Boards", icon: I.Board, href: wsLink("/boards") },
    { id: "notes", label: "Notes", icon: I.Notes, href: wsLink("/notes") },
    {
      id: "calendar",
      label: "Calendar",
      icon: I.Calendar,
      href: wsLink("/calendar"),
    },
    {
      id: "recurring",
      label: "Recurring Tasks",
      icon: I.Repeat,
      href: wsLink("/recurring"),
    },
  ];

  const activeId =
    pathname === "/dashboard"
      ? "dashboard"
      : pathname.includes("/boards")
        ? "boards"
        : pathname.includes("/notes")
          ? "notes"
          : pathname.includes("/calendar")
            ? "calendar"
            : pathname.includes("/recurring")
              ? "recurring"
              : "";

  const collapsed = /\/boards\/[^/]+/.test(pathname);

  return (
    <aside
      className={`hidden md:flex ${
        collapsed ? "w-[56px]" : "w-[244px]"
      } bg-indigo-850 text-white flex-shrink-0 flex-col sidebar-scroll transition-[width] duration-200`}
    >
      {/* Logo */}
      <div
        className={`h-[60px] flex items-center ${
          collapsed ? "justify-center" : "px-4"
        } border-b border-white/[.06]`}
      >
        {collapsed ? (
          <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center font-bold text-sm">
            C
          </div>
        ) : (
          <Wordmark light />
        )}
      </div>

      {/* Workspace switcher */}
      {!collapsed ? (
        <div className="px-3 pt-3 pb-2">
          <div className="text-[10px] uppercase tracking-wider text-indigo-300/70 px-2 mb-1.5 font-semibold">
            Workspace
          </div>
          <div className="space-y-0.5">
            {workspaces.map((w) => {
              const isActive = w.slug === wsSlug;
              return (
                <Link
                  key={w.id}
                  href={`/${w.slug}/boards`}
                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md ${
                    isActive ? "bg-white/10" : "hover:bg-white/5"
                  }`}
                >
                  <Workspace name={w.name} size={22} color={w.color} />
                  <span
                    className={`text-sm flex-1 truncate ${
                      isActive
                        ? "font-medium text-white"
                        : "text-indigo-100/80"
                    }`}
                  >
                    {w.name}
                  </span>
                  {isActive && (
                    <I.Chevron size={14} className="text-indigo-200" />
                  )}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleNewWorkspace}
              disabled={creatingWs}
              className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-indigo-300 hover:text-white hover:bg-white/5 cursor-pointer disabled:opacity-60"
            >
              <div className="w-[22px] h-[22px] rounded-md border border-dashed border-indigo-400/40 flex items-center justify-center">
                <I.PlusSm />
              </div>
              <span className="text-sm">
                {creatingWs ? "Creating…" : "New Workspace"}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="pt-3 pb-2 flex justify-center">
          {activeWorkspace && (
            <Workspace
              name={activeWorkspace.name}
              size={28}
              color={activeWorkspace.color}
            />
          )}
        </div>
      )}

      {/* Nav */}
      <nav
        className={`flex-1 overflow-y-auto ${
          collapsed ? "px-2" : "px-3"
        } pt-2 space-y-0.5`}
      >
        {!collapsed && (
          <div className="text-[10px] uppercase tracking-wider text-indigo-300/70 px-2 mb-1 mt-2 font-semibold">
            Menu
          </div>
        )}
        {navItems.map((item) => {
          const isActive = item.id === activeId;
          return (
            <Link
              key={item.id}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center ${
                collapsed ? "justify-center" : "gap-3 px-2.5"
              } py-2 rounded-md text-sm transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]"
                  : "text-indigo-100/85 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon size={18} />
              {!collapsed && (
                <span className="flex-1 text-left font-medium">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}

        {/* Notifications opens the dropdown panel */}
        <button
          onClick={onNotifClick}
          title={collapsed ? "Notifications" : undefined}
          className={`w-full flex items-center ${
            collapsed ? "justify-center" : "gap-3 px-2.5"
          } py-2 rounded-md text-sm transition text-indigo-100/85 hover:bg-white/5 hover:text-white relative`}
        >
          <I.Bell size={18} />
          {!collapsed && (
            <span className="flex-1 text-left font-medium">Notifications</span>
          )}
          {NOTIF_COUNT > 0 &&
            (collapsed ? (
              <span className="absolute top-1 right-1.5 bg-rose-500 w-2 h-2 rounded-full" />
            ) : (
              <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-[1px] rounded-full">
                {NOTIF_COUNT}
              </span>
            ))}
        </button>
      </nav>

      {/* User block */}
      <div
        className={`mt-auto border-t border-white/[.06] ${
          collapsed ? "py-3 flex justify-center" : "p-3"
        }`}
      >
        {collapsed ? (
          <Avatar member={member} size={32} />
        ) : (
          <div className="flex items-center gap-2.5 px-1">
            <Avatar member={member} size={32} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">
                {user.name}
              </div>
              <div className="text-[11px] text-indigo-300/80 truncate">
                {user.email}
              </div>
            </div>
            <button className="p-1.5 rounded-md hover:bg-white/10 text-indigo-200">
              <I.Settings size={16} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
