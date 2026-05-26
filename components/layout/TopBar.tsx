"use client";

import { useState } from "react";
import { signOut } from "@/app/(auth)/actions";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Wordmark } from "@/components/ui/Wordmark";
import { avatarColor } from "@/lib/utils";
import type { ChromeUser } from "@/types";

export function TopBar({
  user,
  unreadCount,
  onBellClick,
}: {
  user: ChromeUser;
  unreadCount: number;
  onBellClick: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const member = {
    id: user.id,
    name: user.name,
    email: user.email,
    color: avatarColor(user.id),
  };

  return (
    <div className="h-[60px] bg-white border-b border-ink-200 flex items-center gap-4 px-4 md:px-6 flex-shrink-0">
      {/* Mobile wordmark (sidebar is hidden on mobile) */}
      <div className="md:hidden">
        <Wordmark size="base" />
      </div>

      {/* Search — desktop only */}
      <div className="relative flex-1 max-w-xl hidden md:block">
        <I.Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
        />
        <input
          type="text"
          placeholder="Search cards, notes..."
          className="w-full bg-ink-50 border border-transparent focus:border-indigo-600/50 focus:bg-white text-sm rounded-lg pl-9 pr-3 py-2 outline-none transition"
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-ink-400 font-mono bg-white border border-ink-200 rounded px-1.5 py-0.5">
          ⌘K
        </kbd>
      </div>

      {/* Spacer pushes actions right on mobile (search is hidden there) */}
      <div className="flex-1 md:hidden" />

      <div className="flex items-center gap-1 ml-auto">
        <button
          onClick={onBellClick}
          aria-label="Notifications"
          className="relative p-2 rounded-md text-ink-600 hover:bg-ink-100"
        >
          <I.Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
        <div className="w-px h-6 bg-ink-200 mx-2" />

        {/* Account menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Account menu"
            className="block rounded-full hover:ring-2 hover:ring-ink-200 transition"
          >
            <Avatar member={member} size={32} />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-56 bg-white rounded-xl shadow-panel border border-ink-200 overflow-hidden anim-drawer">
                <div className="px-3 py-3 border-b border-ink-100">
                  <div className="text-[13px] font-semibold text-ink-900 truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-ink-500 truncate">
                    {user.email}
                  </div>
                </div>
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-[13px] text-ink-700 hover:bg-ink-50 font-medium"
                >
                  <I.LogOut size={15} className="text-ink-500" /> Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
