"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";
import { AvatarStack } from "@/components/ui/Avatar";
import { useDialogs } from "@/components/ui/DialogProvider";
import { EmptyState } from "@/components/ui/EmptyState";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Spinner } from "@/components/ui/Spinner";
import { apiDelete, apiGet } from "@/lib/api-client";
import type { ArchivedCardRow } from "@/lib/data/cards";

interface BoardArchiveDrawerProps {
  boardId: string;
  onClose: () => void;
  // Called after a restore or a permanent delete, so the caller can
  // refresh the board behind the drawer.
  onRestored: () => void;
}

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const s = Math.max(0, Math.floor((now - then) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function BoardArchiveDrawer({
  boardId,
  onClose,
  onRestored,
}: BoardArchiveDrawerProps) {
  const { confirm } = useDialogs();
  const [rows, setRows] = useState<ArchivedCardRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await apiGet<ArchivedCardRow[]>(
        `/api/boards/${boardId}/archived`,
      );
      if (cancelled) return;
      if (res.error || !res.data) {
        setLoadError(res.error ?? "Failed to load the archive.");
        return;
      }
      setRows(res.data);
    })();
    return () => {
      cancelled = true;
    };
  }, [boardId]);

  // Focus trap + Esc-to-close, matching DialogProvider's pattern.
  useEffect(() => {
    closeBtnRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleRestore(row: ArchivedCardRow) {
    if (busyId) return;
    setBusyId(row.id);
    const res = await apiDelete(`/api/cards/${row.id}/archive`);
    setBusyId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setRows((curr) => curr?.filter((r) => r.id !== row.id) ?? curr);
    toast.success(`"${row.title}" restored.`);
    onRestored();
  }

  async function handleDeleteForever(row: ArchivedCardRow) {
    if (busyId) return;
    const ok = await confirm({
      title: "Delete card forever?",
      message: `"${row.title}" and its checklists, comments, and attachments will be permanently deleted. This can't be undone.`,
      confirmLabel: "Delete forever",
      destructive: true,
    });
    if (!ok) return;
    setBusyId(row.id);
    const res = await apiDelete(`/api/cards/${row.id}`);
    setBusyId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setRows((curr) => curr?.filter((r) => r.id !== row.id) ?? curr);
    toast.success(`"${row.title}" deleted.`);
    onRestored();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 anim-fade"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="anim-modal h-full w-full max-w-[420px] bg-surface border-l border-ink-200 shadow-modal flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-200">
          <h2
            id="archive-drawer-title"
            className="text-[15px] font-bold tracking-tight inline-flex items-center gap-2"
          >
            <I.Archive size={16} /> Archived cards
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-ink-100 text-ink-500"
            aria-label="Close"
          >
            <I.X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loadError && (
            <div className="text-center text-rose-500 text-sm py-8">
              {loadError}
            </div>
          )}
          {!loadError && rows === null && (
            <div className="flex items-center justify-center py-16 text-ink-400">
              <Spinner size={22} />
            </div>
          )}
          {!loadError && rows !== null && rows.length === 0 && (
            <EmptyState
              icon={<I.Archive size={20} />}
              title="Nothing archived yet"
              description="Archived cards land here and can be restored any time."
            />
          )}
          {!loadError && rows !== null && rows.length > 0 && (
            <ul className="space-y-2.5">
              {rows.map((r) => (
                <li
                  key={r.id}
                  className="bg-ink-50 border border-ink-200 rounded-lg p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-ink-900 truncate">
                        {r.title}
                      </div>
                      <div className="text-[11px] text-ink-500 mt-0.5">
                        From {r.columnName} · Archived {timeAgo(r.archivedAt)}
                      </div>
                    </div>
                    {r.assignees.length > 0 && (
                      <AvatarStack members={r.assignees} size={20} max={3} />
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2.5">
                    <PriorityBadge priority={r.priority} />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void handleRestore(r)}
                        disabled={busyId === r.id}
                        className="text-[11.5px] font-semibold text-indigo-600 hover:underline disabled:opacity-60"
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteForever(r)}
                        disabled={busyId === r.id}
                        className="text-[11.5px] font-semibold text-rose-500 hover:underline disabled:opacity-60"
                      >
                        Delete forever
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
