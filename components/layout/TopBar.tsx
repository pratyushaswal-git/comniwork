"use client";

import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Wordmark } from "@/components/ui/Wordmark";
import { CURRENT_USER } from "@/lib/mock-data";

const NOTIF_COUNT = 3;

export function TopBar({ onBellClick }: { onBellClick: () => void }) {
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

      {/* Spacer pushes actions right on mobile */}
      <div className="flex-1 md:hidden" />

      <div className="flex items-center gap-1">
        <button
          onClick={onBellClick}
          aria-label="Notifications"
          className="relative p-2 rounded-md text-ink-600 hover:bg-ink-100"
        >
          <I.Bell size={18} />
          {NOTIF_COUNT > 0 && (
            <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {NOTIF_COUNT}
            </span>
          )}
        </button>
        <div className="w-px h-6 bg-ink-200 mx-2" />
        <Avatar member={CURRENT_USER} size={32} />
      </div>
    </div>
  );
}
