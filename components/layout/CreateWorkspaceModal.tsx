"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Workspace } from "@/components/ui/Workspace";
import { apiPost } from "@/lib/api-client";

const COLOR_PALETTE = [
  "#4F46E5",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#F43F5E",
  "#8B5CF6",
  "#0EA5E9",
  "#64748B",
];

export function CreateWorkspaceModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (slug: string) => void;
}) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLOR_PALETTE[0]);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit() {
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    const res = await apiPost<{ slug: string }>("/api/workspaces", {
      name: trimmed,
      color,
    });
    setBusy(false);
    if (res.error || !res.data) {
      toast.error(res.error ?? "Failed to create workspace.");
      return;
    }
    onCreated(res.data.slug);
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm anim-fade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cws-title"
        className="anim-modal bg-surface rounded-2xl shadow-modal w-full max-w-[420px] p-5"
      >
        <div className="flex items-center gap-3">
          <Workspace name={name || "W"} size={36} color={color} />
          <h2 id="cws-title" className="text-base font-bold text-ink-900">
            New workspace
          </h2>
        </div>

        <label
          htmlFor="cws-name"
          className="block text-xs font-semibold text-ink-700 mt-4 mb-1"
        >
          Workspace name
        </label>
        <input
          id="cws-name"
          ref={inputRef}
          value={name}
          placeholder="e.g. Spark Agency"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void submit();
            }
          }}
          className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm text-ink-900 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/10"
        />

        <div className="text-xs font-semibold text-ink-700 mt-4 mb-2">Color</div>
        <div className="flex flex-wrap gap-2">
          {COLOR_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              onClick={() => setColor(c)}
              style={{ background: c }}
              className={`w-7 h-7 rounded-md transition ${
                color === c
                  ? "ring-2 ring-offset-2 ring-offset-surface ring-ink-400"
                  : "hover:scale-105"
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3.5 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!name.trim() || busy}
            className="rounded-lg px-3.5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 transition-colors"
          >
            {busy ? "Creating…" : "Create workspace"}
          </button>
        </div>
      </div>
    </div>
  );
}
