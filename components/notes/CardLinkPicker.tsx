"use client";

import { useEffect, useMemo, useState } from "react";
import { I } from "@/components/icons";
import { apiGet } from "@/lib/api-client";
import type { BoardCatalog } from "@/lib/data/boards";

interface CardLinkPickerProps {
  workspaceId: string;
  workspaceSlug: string;
  onClose: () => void;
  // Receives an absolute path like "/{slug}/boards/{boardId}?card={cardId}"
  // and the user-visible label (the card title).
  onPick: (href: string, label: string) => void;
}

export function CardLinkPicker({
  workspaceId,
  workspaceSlug,
  onClose,
  onPick,
}: CardLinkPickerProps) {
  const [catalog, setCatalog] = useState<BoardCatalog[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiGet<BoardCatalog[]>(`/api/workspaces/${workspaceId}/catalog`).then(
      (res) => {
        if (cancelled) return;
        if (res.error || !res.data) {
          setLoadError(res.error ?? "Failed to load.");
          return;
        }
        setCatalog(res.data);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  // Esc to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const filtered = useMemo(() => {
    if (!catalog) return [];
    const needle = q.trim().toLowerCase();
    if (!needle) return catalog;
    return catalog
      .map((b) => ({
        ...b,
        cards: b.cards.filter(
          (c) =>
            c.title.toLowerCase().includes(needle) ||
            b.name.toLowerCase().includes(needle),
        ),
      }))
      .filter((b) => b.cards.length > 0);
  }, [catalog, q]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 bg-ink-900/40 backdrop-blur-sm anim-fade"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="anim-modal bg-white rounded-xl shadow-modal w-full max-w-[560px] mt-[10vh] overflow-hidden"
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-ink-100">
          <I.Search size={15} className="text-ink-400" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search boards and cards…"
            className="flex-1 text-[14px] bg-transparent outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-ink-500 hover:bg-ink-100"
          >
            <I.X size={15} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto py-2">
          {loadError && (
            <div className="px-4 py-6 text-center text-[13px] text-rose-500">
              {loadError}
            </div>
          )}
          {!loadError && catalog === null && (
            <div className="px-4 py-6 text-center text-[13px] text-ink-400">
              Loading…
            </div>
          )}
          {!loadError && catalog && filtered.length === 0 && (
            <div className="px-4 py-6 text-center text-[13px] text-ink-400">
              No matches.
            </div>
          )}
          {filtered.map((b) => (
            <div key={b.id} className="px-2 py-1">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                <I.Board size={11} /> {b.name}
              </div>
              {b.cards.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onPick(
                      `/${workspaceSlug}/boards/${b.id}?card=${c.id}`,
                      c.title,
                    );
                    onClose();
                  }}
                  className="w-full flex items-center gap-2 text-left px-2 py-1.5 rounded-md hover:bg-ink-50"
                >
                  <span className="text-[13px] text-ink-800 font-medium truncate flex-1">
                    {c.title}
                  </span>
                  <span className="text-[10.5px] text-ink-400">
                    {c.columnName}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
