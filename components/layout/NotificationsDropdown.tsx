"use client";

import { useEffect, useState, type ReactNode } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Workspace } from "@/components/ui/Workspace";
import { TEAM_MAP } from "@/lib/mock-data";

type NotifType =
  | "assign"
  | "mention"
  | "due"
  | "move"
  | "comment"
  | "recurring";

interface NotifItem {
  id: number;
  type: NotifType;
  from: string | null;
  text: string;
  target: string;
  when: string;
  read: boolean;
  subtitle?: string;
  board: string;
}

const NOTIFS_INITIAL: NotifItem[] = [
  {
    id: 1,
    type: "assign",
    from: "maya",
    text: "assigned you to ",
    target: "Review proposal draft",
    when: "10 min ago",
    read: false,
    board: "Client Projects",
  },
  {
    id: 2,
    type: "mention",
    from: "riya",
    text: "mentioned you in a comment on ",
    target: "Design homepage mockup",
    when: "1 hour ago",
    read: false,
    board: "Client Projects",
  },
  {
    id: 3,
    type: "due",
    from: null,
    text: "",
    target: "Send weekly report to client",
    when: "2 hours ago",
    read: false,
    subtitle: "is due tomorrow",
    board: "Client Projects",
  },
  {
    id: 4,
    type: "move",
    from: "dev",
    text: "moved ",
    target: "SEO audit for client site",
    when: "1 day ago",
    read: true,
    subtitle: "to Done",
    board: "Client Projects",
  },
  {
    id: 5,
    type: "comment",
    from: "sam",
    text: "commented on ",
    target: "Design homepage mockup",
    when: "2 days ago",
    read: true,
    board: "Client Projects",
  },
  {
    id: 6,
    type: "recurring",
    from: null,
    text: "",
    target: "Team sync meeting prep",
    when: "3 days ago",
    read: true,
    subtitle: "auto-generated for this week",
    board: "Client Projects",
  },
];

function NotifIcon({ type }: { type: NotifType }) {
  const cfg: Record<NotifType, { bg: string; icon: ReactNode }> = {
    assign: { bg: "#4F46E5", icon: <I.User size={11} /> },
    mention: { bg: "#8B5CF6", icon: <I.Mention size={11} /> },
    due: { bg: "#F59E0B", icon: <I.Clock size={11} /> },
    move: { bg: "#10B981", icon: <I.Move size={11} /> },
    comment: { bg: "#3B82F6", icon: <I.Comment size={11} /> },
    recurring: { bg: "#F43F5E", icon: <I.Repeat size={11} /> },
  };
  const c = cfg[type];
  return (
    <div
      style={{ background: c.bg }}
      className="w-5 h-5 rounded-full flex items-center justify-center text-white absolute -bottom-1 -right-1 ring-2 ring-white"
    >
      {c.icon}
    </div>
  );
}

function NotifRow({
  n,
  onMark,
}: {
  n: NotifItem;
  onMark: (id: number) => void;
}) {
  return (
    <div
      onClick={() => !n.read && onMark(n.id)}
      className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition relative ${
        n.read
          ? "hover:bg-ink-50"
          : "bg-indigo-600/[.03] hover:bg-indigo-600/[.06]"
      }`}
    >
      {!n.read && (
        <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-indigo-600" />
      )}

      <div className="relative flex-shrink-0">
        {n.from ? (
          <Avatar member={n.from} size={36} />
        ) : (
          <div className="w-9 h-9 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-500">
            <I.Clock size={16} />
          </div>
        )}
        <NotifIcon type={n.type} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-[13px] text-ink-800 leading-snug">
          {n.from && (
            <strong className="font-semibold text-ink-900">
              {TEAM_MAP[n.from]?.name}
            </strong>
          )}
          {n.text && <span> {n.text}</span>}
          {!n.from && (
            <span className="font-semibold text-ink-900">
              &quot;{n.target}&quot;
            </span>
          )}
          {n.from && (
            <strong className="font-semibold text-ink-900">
              &quot;{n.target}&quot;
            </strong>
          )}
          {n.subtitle && <span className="text-ink-600"> {n.subtitle}</span>}
        </div>
        <div className="flex items-center gap-2 mt-1 text-[11px] text-ink-500">
          <span className="inline-flex items-center gap-1">
            <Workspace name="Spark Agency" size={10} color="#4F46E5" /> {n.board}
          </span>
          <span className="text-ink-300">·</span>
          <span>{n.when}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {!n.read && (
          <span className="w-2 h-2 rounded-full bg-indigo-600" />
        )}
        <button className="p-1.5 rounded-md hover:bg-white text-ink-400 hover:text-ink-700">
          <I.ArrowR size={14} />
        </button>
      </div>
    </div>
  );
}

export function NotificationsDropdown({ onClose }: { onClose: () => void }) {
  const [notifs, setNotifs] = useState<NotifItem[]>(NOTIFS_INITIAL);
  const [filter, setFilter] = useState<"all" | "unread" | "mention">("all");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const unread = notifs.filter((n) => !n.read).length;
  const visible = notifs.filter((n) =>
    filter === "all"
      ? true
      : filter === "unread"
        ? !n.read
        : n.type === "mention",
  );

  const markOne = (id: number) =>
    setNotifs((ns) =>
      ns.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  const markAll = () =>
    setNotifs((ns) => ns.map((n) => ({ ...n, read: true })));

  const tabs = [
    { id: "all" as const, label: "All", count: notifs.length },
    { id: "unread" as const, label: "Unread", count: unread },
    {
      id: "mention" as const,
      label: "Mentions",
      count: notifs.filter((n) => n.type === "mention").length,
    },
  ];

  return (
    <div className="absolute inset-0 z-40" onClick={onClose}>
      <div className="absolute inset-0 bg-ink-900/30 backdrop-blur-[1px]" />

      <div
        className="absolute top-2 right-3 md:right-6 anim-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-[440px] max-w-[calc(100vw-1.5rem)] bg-white rounded-xl shadow-panel border border-ink-200 overflow-hidden flex flex-col"
          style={{ maxHeight: "calc(100dvh - 100px)" }}
        >
          {/* Header */}
          <div className="px-4 pt-4 pb-3 border-b border-ink-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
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
                onClick={markAll}
                className="text-[12px] font-semibold text-indigo-600 hover:underline"
              >
                Mark all read
              </button>
            </div>
            <div className="flex items-center gap-1 mt-3">
              {tabs.map((t) => (
                <button
                  key={t.id}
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
              <div className="flex-1" />
              <button className="p-1 rounded hover:bg-ink-100 text-ink-500">
                <I.Settings size={14} />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="overflow-y-auto divide-y divide-ink-100 flex-1">
            {visible.length === 0 && (
              <div className="text-center text-[12px] text-ink-400 py-14 px-6">
                <I.Check size={26} className="mx-auto text-emerald-500 mb-2" />
                You&apos;re all caught up.
              </div>
            )}
            {visible.map((n) => (
              <NotifRow key={n.id} n={n} onMark={markOne} />
            ))}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-ink-100 bg-ink-50/60 flex items-center justify-between text-[12px]">
            <button className="text-ink-500 hover:text-ink-800 font-medium">
              View archive
            </button>
            <button className="text-indigo-600 font-semibold hover:underline">
              Notification settings →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
