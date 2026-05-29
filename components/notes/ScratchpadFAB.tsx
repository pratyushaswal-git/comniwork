"use client";

import dynamic from "next/dynamic";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";
import { apiPost } from "@/lib/api-client";
import type { WorkspaceLite } from "@/lib/data/workspaces";
import type { NoteRow } from "@/lib/data/notes";

// Lazy-load Tiptap so the ~150 KB editor bundle only ships when the user
// actually opens the scratchpad.
const NoteEditor = dynamic(
  () => import("./NoteEditor").then((m) => m.NoteEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[180px] text-[13px] text-ink-400 py-2">
        Loading editor…
      </div>
    ),
  },
);

interface ScratchpadFABProps {
  workspaces: WorkspaceLite[];
}

// Floating "quick note" button visible on every dashboard route once
// we can resolve a workspace from the URL path. Saves into the
// workspace's `Scratchpad` folder.
export function ScratchpadFAB({ workspaces }: ScratchpadFABProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Resolve the active workspace from the URL slug. /dashboard or other
  // workspace-less routes -> hide the FAB.
  const activeWs = useMemo(() => {
    const slug = pathname.split("/")[1] ?? "";
    return workspaces.find((w) => w.slug === slug) ?? null;
  }, [pathname, workspaces]);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Reset draft when the modal opens
  useEffect(() => {
    if (open) {
      setTitle("");
      setContent(null);
    }
  }, [open]);

  async function save() {
    if (!activeWs || saving) return;
    const t = title.trim();
    if (!t && (!content || content === '{"type":"doc","content":[]}')) {
      setOpen(false);
      return;
    }
    setSaving(true);
    const res = await apiPost<NoteRow>("/api/notes", {
      workspaceId: activeWs.id,
      title: t || "Scratch",
      content,
      folder: "Scratchpad",
    });
    setSaving(false);
    if (res.error || !res.data) {
      toast.error(res.error ?? "Failed to save note.");
      return;
    }
    setOpen(false);
    router.push(`/${activeWs.slug}/notes?id=${res.data.id}`);
  }

  if (!activeWs) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Quick note"
        aria-label="Quick note"
        className="fixed right-5 bottom-[76px] md:bottom-5 z-30 w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-modal"
      >
        <I.Pencil size={18} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-sm anim-fade"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="anim-modal bg-surface rounded-2xl shadow-modal w-full max-w-[600px] mt-[8vh] overflow-hidden flex flex-col"
          >
            <div className="flex items-center gap-2 px-5 pt-4 pb-3">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-500">
                <I.Pencil size={11} />
                Quick note · {activeWs.name} / Scratchpad
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-auto p-1.5 rounded-md text-ink-500 hover:bg-ink-100"
              >
                <I.X size={14} />
              </button>
            </div>

            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (optional)"
              className="px-5 text-[22px] font-bold tracking-tight bg-transparent border-none outline-none"
            />

            <div className="px-5 py-3 max-h-[50vh] overflow-y-auto">
              <NoteEditor
                content={content}
                onChange={setContent}
                placeholder="Capture a thought…"
              />
            </div>

            <div className="flex items-center gap-2 px-5 py-3 border-t border-ink-100 bg-ink-50/50">
              <span className="text-[11px] text-ink-500">
                Saved to <strong>{activeWs.name}</strong> / Scratchpad
              </span>
              <div className="flex-1" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[12.5px] font-medium text-ink-600 hover:text-ink-900 px-2.5 py-1.5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-md px-3 py-1.5"
              >
                <I.Send size={12} /> {saving ? "Saving…" : "Save note"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
