"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";
import { Workspace } from "@/components/ui/Workspace";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { PendingInviteForUser } from "@/lib/data/invites";
import type { NotificationRow } from "@/lib/data/notifications";

interface NotificationsDropdownProps {
  onClose: () => void;
  // Bubbles up so the bell badge can stay in sync.
  onUnreadCountChange?: (count: number) => void;
}

type FilterKey = "all" | "unread" | "mention";

// Icon + color treatment per notification.type. Falls back to a neutral
// indigo bell for anything unrecognised.
function typeBadge(type: string): {
  bg: string;
  fg: string;
  icon: typeof I.Bell;
} {
  switch (type) {
    case "MENTIONED":
      return {
        bg: "bg-indigo-500/15",
        fg: "text-indigo-600",
        icon: I.Mention ?? I.Bell,
      };
    case "ASSIGNED":
      return { bg: "bg-emerald-500/15", fg: "text-emerald-600", icon: I.User };
    case "DUE_SOON":
      return { bg: "bg-amber-500/15", fg: "text-amber-600", icon: I.Clock };
    case "OVERDUE":
      return {
        bg: "bg-rose-500/15",
        fg: "text-rose-500",
        icon: I.AlertTri ?? I.Bell,
      };
    case "CARD_MOVED":
      return { bg: "bg-sky-500/15", fg: "text-sky-600", icon: I.Move };
    case "WORKSPACE_INVITE":
      return { bg: "bg-indigo-500/15", fg: "text-indigo-600", icon: I.User };
    default:
      return { bg: "bg-ink-100", fg: "text-ink-500", icon: I.Bell };
  }
}

function timeAgo(iso: string): string {
  const t = new Date(iso).getTime();
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function NotificationsDropdown({
  onClose,
  onUnreadCountChange,
}: NotificationsDropdownProps) {
  const router = useRouter();
  const [items, setItems] = useState<NotificationRow[] | null>(null);
  const [invites, setInvites] = useState<PendingInviteForUser[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [actingInviteId, setActingInviteId] = useState<string | null>(null);

  // ——— Initial fetch (notifications + pending invites) ———
  useEffect(() => {
    let ignore = false;
    apiGet<{ items: NotificationRow[]; unreadCount: number }>(
      "/api/notifications",
    ).then((res) => {
      if (ignore) return;
      if (res.error || !res.data) {
        setLoadError(res.error ?? "Failed to load notifications.");
        return;
      }
      setItems(res.data.items);
      onUnreadCountChange?.(res.data.unreadCount);
    });
    apiGet<{ items: PendingInviteForUser[] }>("/api/invites").then((res) => {
      if (ignore) return;
      if (res.data) setInvites(res.data.items);
    });
    return () => {
      ignore = true;
    };
  }, [onUnreadCountChange]);

  async function handleAcceptInvite(id: string) {
    setActingInviteId(id);
    const res = await apiPost(`/api/invites/${id}/accept`);
    setActingInviteId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setInvites((curr) => curr.filter((i) => i.id !== id));
    router.refresh();
  }

  async function handleDeclineInvite(id: string) {
    setActingInviteId(id);
    const res = await apiPost(`/api/invites/${id}/decline`);
    setActingInviteId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setInvites((curr) => curr.filter((i) => i.id !== id));
  }

  // Esc to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const list = items ?? [];
  const unread = list.filter((n) => !n.isRead).length;
  const visible = list.filter((n) =>
    filter === "all"
      ? true
      : filter === "unread"
        ? !n.isRead
        : n.type === "MENTIONED",
  );

  async function markOne(id: string) {
    // Optimistic
    setItems((prev) =>
      (prev ?? []).map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
    onUnreadCountChange?.(Math.max(0, unread - 1));
    const res = await apiPatch(`/api/notifications/${id}`);
    if (res.error) {
      // Refetch on failure to resync.
      const r = await apiGet<{ items: NotificationRow[]; unreadCount: number }>(
        "/api/notifications",
      );
      if (r.data) {
        setItems(r.data.items);
        onUnreadCountChange?.(r.data.unreadCount);
      }
    }
  }

  async function markAll() {
    setItems((prev) =>
      (prev ?? []).map((n) => ({ ...n, isRead: true })),
    );
    onUnreadCountChange?.(0);
    await apiPost("/api/notifications/mark-all-read");
  }

  const tabs: { id: FilterKey; label: string; count: number }[] = [
    { id: "all", label: "All", count: list.length },
    { id: "unread", label: "Unread", count: unread },
    {
      id: "mention",
      label: "Mentions",
      count: list.filter((n) => n.type === "MENTIONED").length,
    },
  ];

  return (
    <div className="fixed inset-0 z-40" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />

      {/* Mobile: full-screen sheet. Desktop: anchored dropdown. */}
      <div
        className="absolute inset-0 md:inset-auto md:top-[68px] md:right-6 anim-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-full h-full md:w-[440px] md:h-auto md:max-w-[calc(100vw-1.5rem)] bg-surface md:rounded-xl shadow-panel border-0 md:border border-ink-200 overflow-hidden flex flex-col"
          style={{ maxHeight: "100dvh" }}
        >
          {/* Header */}
          <div className="px-4 pt-4 pb-3 border-b border-ink-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="md:hidden p-1 -ml-1 text-ink-500 hover:bg-ink-100 rounded-md"
                  aria-label="Close"
                >
                  <I.ChevL size={18} />
                </button>
                <h2 className="text-[16px] font-bold tracking-tight">
                  Notifications
                </h2>
                {unread > 0 && (
                  <span className="text-[10px] font-bold text-white bg-rose-500 rounded-full px-1.5 py-0.5">
                    {unread} new
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={markAll}
                disabled={unread === 0}
                className="text-[12px] font-semibold text-indigo-600 hover:underline disabled:opacity-50 disabled:no-underline"
              >
                Mark all read
              </button>
            </div>
            <div className="flex items-center gap-1 mt-3">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`text-[12px] font-semibold rounded-md px-2.5 py-1 ${
                    filter === t.id
                      ? "bg-ink-100 text-ink-900"
                      : "text-ink-500 hover:text-ink-800"
                  }`}
                >
                  {t.label}{" "}
                  <span className="text-ink-400 font-medium">{t.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto divide-y divide-ink-100 flex-1">
            {/* Pending workspace invitations — actionable, pinned on top */}
            {invites.length > 0 && (
              <div className="bg-indigo-50/40">
                <div className="px-4 pt-3 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-indigo-600">
                  Invitations
                </div>
                {invites.map((inv) => (
                  <div key={inv.id} className="px-4 py-3 flex items-start gap-3">
                    <Workspace
                      name={inv.workspace.name}
                      size={32}
                      color={inv.workspace.color}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] text-ink-900 leading-snug">
                        <span className="font-semibold">
                          {inv.invitedByName}
                        </span>{" "}
                        invited you to{" "}
                        <span className="font-semibold">
                          {inv.workspace.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => handleAcceptInvite(inv.id)}
                          disabled={actingInviteId === inv.id}
                          className="text-[12px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-md px-3 py-1.5"
                        >
                          {actingInviteId === inv.id ? "Joining…" : "Accept"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeclineInvite(inv.id)}
                          disabled={actingInviteId === inv.id}
                          className="text-[12px] font-medium text-ink-600 hover:text-rose-500 disabled:opacity-60 rounded-md px-3 py-1.5 border border-ink-200 hover:border-rose-200"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {loadError && (
              <div className="text-center text-[12.5px] text-rose-500 py-10 px-6">
                {loadError}
              </div>
            )}
            {!loadError && items === null && (
              <div className="text-center text-[12px] text-ink-400 py-10 px-6">
                Loading…
              </div>
            )}
            {!loadError &&
              items !== null &&
              visible.length === 0 &&
              !(filter === "all" && invites.length > 0) && (
                <div className="text-center text-[12px] text-ink-400 py-14 px-6">
                  <I.Check size={26} className="mx-auto text-emerald-500 mb-2" />
                  {filter === "all"
                    ? "No notifications yet."
                    : filter === "unread"
                      ? "You're all caught up."
                      : "No mentions."}
                </div>
              )}
            {visible.map((n) => (
              <NotifRow key={n.id} n={n} onMark={markOne} onClose={onClose} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function NotifRow({
  n,
  onMark,
  onClose,
}: {
  n: NotificationRow;
  onMark: (id: string) => void;
  onClose: () => void;
}) {
  const badge = typeBadge(n.type);
  const Icon = badge.icon;

  const body = (
    <>
      <div className="relative flex-shrink-0">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center ${badge.bg} ${badge.fg}`}
        >
          <Icon size={15} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] text-ink-800 leading-snug break-words">
          {n.message}
        </div>
        <div className="text-[11px] text-ink-500 mt-1">{timeAgo(n.createdAt)}</div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {!n.isRead && (
          <span className="w-2 h-2 rounded-full bg-indigo-600" />
        )}
      </div>
    </>
  );

  const cls = `flex items-start gap-3 px-4 py-3 transition relative ${
    !n.isRead ? "bg-indigo-600/[.03]" : ""
  } hover:bg-ink-50 cursor-pointer`;

  if (n.linkTo) {
    return (
      <Link
        href={n.linkTo}
        onClick={() => {
          if (!n.isRead) onMark(n.id);
          onClose();
        }}
        className={cls}
      >
        {!n.isRead && (
          <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-indigo-600" />
        )}
        {body}
      </Link>
    );
  }

  return (
    <div
      onClick={() => {
        if (!n.isRead) onMark(n.id);
      }}
      className={cls}
    >
      {!n.isRead && (
        <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-indigo-600" />
      )}
      {body}
    </div>
  );
}
