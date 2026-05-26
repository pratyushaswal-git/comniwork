"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Workspace } from "@/components/ui/Workspace";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { NoteRow } from "@/lib/data/notes";
import { CardLinkPicker } from "./CardLinkPicker";

// Lazy-load Tiptap — keeps the ~150 KB out of every other route.
const NoteEditor = dynamic(
  () => import("./NoteEditor").then((m) => m.NoteEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[300px] text-[14.5px] text-ink-400 px-1 py-2">
        Loading editor…
      </div>
    ),
  },
);

interface NotesWorkspaceProps {
  workspaceId: string;
  workspaceSlug: string;
  workspaceName: string;
  workspaceColor: string;
  initialNotes: NoteRow[];
  initialSelectedId: string | null;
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

export function NotesWorkspace({
  workspaceId,
  workspaceSlug,
  workspaceName,
  workspaceColor,
  initialNotes,
  initialSelectedId,
}: NotesWorkspaceProps) {
  const router = useRouter();
  const search = useSearchParams();

  const [notes, setNotes] = useState<NoteRow[]>(initialNotes);
  const [selectedId, setSelectedIdRaw] = useState<string | null>(
    initialSelectedId ?? initialNotes[0]?.id ?? null,
  );
  // Mobile master/detail: on small screens the rail and editor share
  // the viewport poorly, so we show one at a time. Desktop always
  // ignores this (the md:flex classes win).
  const [mobileView, setMobileView] = useState<"list" | "editor">(
    initialSelectedId ? "editor" : "list",
  );
  const setSelectedId = useCallback((id: string | null) => {
    setSelectedIdRaw(id);
    if (id) setMobileView("editor");
  }, []);
  const [savingState, setSavingState] = useState<"idle" | "saving" | "saved">(
    "idle",
  );
  const [creating, setCreating] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  // Server-side search results override the local `notes` list while the
  // query is active. `null` = no active search.
  const [searchResults, setSearchResults] = useState<NoteRow[] | null>(null);
  const [searching, setSearching] = useState(false);
  // Once the user picks a card, we drop the result here; the editor watches
  // and inserts the link, then clears it via onConsumed.
  const [pendingCardLink, setPendingCardLink] = useState<{
    href: string;
    label: string;
  } | null>(null);

  // Local drafts for the selected note — debounced before they're PATCHed.
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState<string | null>(null);

  const selected = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId],
  );

  // Keep the URL ?id=… in sync — supports refresh + share.
  useEffect(() => {
    const params = new URLSearchParams(Array.from(search.entries()));
    if (selectedId) params.set("id", selectedId);
    else params.delete("id");
    const next = params.toString();
    const current = search.toString();
    if (next !== current) {
      router.replace(`?${next}`, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  // When the selected note changes, sync drafts.
  useEffect(() => {
    if (selected) {
      setDraftTitle(selected.title);
      setDraftContent(selected.content);
    } else {
      setDraftTitle("");
      setDraftContent(null);
    }
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ——— PATCH helper ———
  const patchSelected = useCallback(
    async (body: Record<string, unknown>) => {
      if (!selectedId) return;
      setSavingState("saving");
      const res = await apiPatch<NoteRow>(`/api/notes/${selectedId}`, body);
      if (res.error || !res.data) {
        setSavingState("idle");
        window.alert(res.error ?? "Failed to save.");
        return;
      }
      setSavingState("saved");
      // Splice updated row into the list.
      setNotes((prev) =>
        sortNotes(prev.map((n) => (n.id === res.data!.id ? res.data! : n))),
      );
      setTimeout(() => {
        setSavingState((s) => (s === "saved" ? "idle" : s));
      }, 1500);
    },
    [selectedId],
  );

  // Debounced autosave: title.
  useEffect(() => {
    if (!selected) return;
    if (draftTitle === selected.title) return;
    const t = setTimeout(() => {
      if (draftTitle.trim() && draftTitle !== selected.title) {
        void patchSelected({ title: draftTitle.trim() });
      }
    }, 600);
    return () => clearTimeout(t);
  }, [draftTitle, selected, patchSelected]);

  // Debounced autosave: content.
  useEffect(() => {
    if (!selected) return;
    if ((selected.content ?? null) === (draftContent ?? null)) return;
    const t = setTimeout(() => {
      void patchSelected({ content: draftContent });
    }, 600);
    return () => clearTimeout(t);
  }, [draftContent, selected, patchSelected]);

  async function createNote() {
    if (creating) return;
    setCreating(true);
    const res = await apiPost<NoteRow>("/api/notes", {
      workspaceId,
      title: "Untitled note",
    });
    setCreating(false);
    if (res.error || !res.data) {
      window.alert(res.error ?? "Failed to create note.");
      return;
    }
    setNotes((prev) => sortNotes([res.data!, ...prev]));
    setSelectedId(res.data.id);
  }

  async function togglePinned() {
    if (!selected) return;
    await patchSelected({ isPinned: !selected.isPinned });
  }

  async function deleteSelected() {
    if (!selected) return;
    if (!window.confirm(`Delete "${selected.title}"?`)) return;
    const res = await apiDelete(`/api/notes/${selected.id}`);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    const remaining = notes.filter((n) => n.id !== selected.id);
    setNotes(remaining);
    const nextId = remaining[0]?.id ?? null;
    setSelectedIdRaw(nextId);
    setMobileView(nextId ? "editor" : "list");
  }

  async function renameFolder(from: string, to: string) {
    const res = await apiPost<{ moved: number }>("/api/notes/folders", {
      workspaceId,
      from,
      to,
    });
    if (res.error) {
      window.alert(res.error);
      return;
    }
    setNotes((prev) =>
      sortNotes(prev.map((n) => (n.folder === from ? { ...n, folder: to } : n))),
    );
  }

  async function deleteFolder(name: string) {
    if (
      !window.confirm(
        `Delete folder "${name}"? Its notes will move to Uncategorized.`,
      )
    ) {
      return;
    }
    const res = await apiPost<{ moved: number }>("/api/notes/folders", {
      workspaceId,
      from: name,
      to: null,
    });
    if (res.error) {
      window.alert(res.error);
      return;
    }
    setNotes((prev) =>
      sortNotes(
        prev.map((n) => (n.folder === name ? { ...n, folder: null } : n)),
      ),
    );
  }

  // Debounced server-side search. `q` is trimmed; empty -> clear results.
  // `ignore` cancels stale promises from earlier searchQ values so a slow
  // earlier fetch can't overwrite a newer one (or the cleared state).
  useEffect(() => {
    const trimmed = searchQ.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearching(false);
      return;
    }
    let ignore = false;
    setSearching(true);
    const t = setTimeout(async () => {
      const res = await apiGet<NoteRow[]>(
        `/api/notes?workspaceId=${workspaceId}&q=${encodeURIComponent(trimmed)}`,
      );
      if (ignore) return;
      setSearching(false);
      if (res.error || !res.data) return;
      setSearchResults(res.data);
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(t);
    };
  }, [searchQ, workspaceId]);

  // The list shown in the rail — search results (when active) or local
  // notes (default).
  const displayNotes = searchResults ?? notes;

  // Group notes for the rail: pinned first, then by folder.
  const grouped = useMemo(() => groupNotes(displayNotes), [displayNotes]);

  return (
    <main className="flex-1 overflow-hidden flex flex-col md:flex-row">
      {/* Left rail (mobile: full screen when in list view, hidden in editor view) */}
      <aside
        className={`${
          mobileView === "list" ? "flex flex-1" : "hidden"
        } md:flex md:flex-none md:flex-1-0-auto md:w-[300px] flex-shrink-0 border-b md:border-b-0 md:border-r border-ink-200 bg-white flex-col min-h-0`}
      >
        <div className="px-4 pt-4 pb-3 border-b border-ink-100">
          <div className="flex items-center gap-2 text-[12px] text-ink-500 mb-1.5">
            <Workspace name={workspaceName} size={14} color={workspaceColor} />
            {workspaceName}
          </div>
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-[18px] font-bold tracking-tight">Notes</h1>
            <button
              type="button"
              onClick={createNote}
              disabled={creating}
              className="inline-flex items-center gap-1 text-[12px] font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-md px-2 py-1.5"
            >
              <I.Plus size={13} /> {creating ? "Adding…" : "New"}
            </button>
          </div>

          <div className="relative mt-2.5">
            <I.Search
              size={13}
              className="absolute left-2 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search notes…"
              className="w-full bg-ink-50 focus:bg-white border border-transparent focus:border-indigo-600/50 text-[12.5px] rounded-md pl-7 pr-7 py-1.5 outline-none transition"
            />
            {searchQ && (
              <button
                type="button"
                onClick={() => setSearchQ("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 text-ink-400 hover:text-ink-700"
                title="Clear"
              >
                <I.X size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-3">
          {grouped.pinned.length > 0 && (
            <NoteGroup
              label="Pinned"
              icon={<I.Pin size={11} />}
              notes={grouped.pinned}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}
          {grouped.folders.map(([folder, list]) => (
            <NoteGroup
              key={folder ?? "__uncat__"}
              label={folder ?? "Uncategorized"}
              icon={<I.Folder size={11} />}
              notes={list}
              selectedId={selectedId}
              onSelect={setSelectedId}
              folderName={folder}
              onRenameFolder={
                folder
                  ? async (next) => {
                      if (!next || next === folder) return;
                      await renameFolder(folder, next);
                    }
                  : undefined
              }
              onDeleteFolder={
                folder
                  ? async () => {
                      await deleteFolder(folder);
                    }
                  : undefined
              }
            />
          ))}
          {displayNotes.length === 0 && (
            <div className="text-center text-[12px] text-ink-400 py-10">
              {searchQ ? (
                searching ? (
                  "Searching…"
                ) : (
                  <>No matches for &ldquo;{searchQ}&rdquo;.</>
                )
              ) : (
                <>
                  No notes yet. Hit{" "}
                  <span className="font-semibold text-ink-600">+ New</span> to
                  start.
                </>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Editor pane (mobile: visible only when a note is open) */}
      <section
        className={`${
          mobileView === "editor" ? "flex-1" : "hidden"
        } md:block md:flex-1 min-w-0 overflow-y-auto bg-ink-50`}
      >
        {selected ? (
          <div className="max-w-[820px] mx-auto px-5 sm:px-8 py-7">
            <button
              type="button"
              onClick={() => setMobileView("list")}
              className="md:hidden mb-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-600 hover:text-indigo-600"
            >
              <I.ChevL size={14} /> All notes
            </button>
            <div className="flex items-start gap-2 flex-wrap">
              <input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="flex-1 min-w-0 text-[26px] font-bold tracking-tight bg-transparent border-none outline-none"
              />
              <div className="flex items-center gap-1">
                <FolderPicker
                  current={selected.folder}
                  folders={allFolderNames(notes)}
                  onChange={(next) =>
                    void patchSelected({ folder: next ?? null })
                  }
                />
                <button
                  type="button"
                  onClick={togglePinned}
                  title={selected.isPinned ? "Unpin" : "Pin to top"}
                  className={`p-2 rounded-md border ${
                    selected.isPinned
                      ? "bg-amber-500/10 border-amber-200 text-amber-600"
                      : "border-ink-200 text-ink-500 hover:bg-ink-100"
                  }`}
                >
                  <I.Pin size={14} />
                </button>
                <button
                  type="button"
                  onClick={deleteSelected}
                  title="Delete"
                  className="p-2 rounded-md border border-ink-200 text-ink-500 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200"
                >
                  <I.Trash size={14} />
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 text-[12px] text-ink-500">
              <Avatar member={selected.author} size={18} />
              <span className="font-medium text-ink-700">
                {selected.author.name}
              </span>
              <span>·</span>
              <span>Edited {timeAgo(selected.updatedAt)}</span>
              {savingState !== "idle" && (
                <>
                  <span>·</span>
                  <span
                    className={
                      savingState === "saving"
                        ? "text-ink-400"
                        : "text-emerald-600"
                    }
                  >
                    {savingState === "saving" ? "Saving…" : "Saved"}
                  </span>
                </>
              )}
            </div>

            <div className="mt-5 bg-white border border-ink-200 rounded-xl shadow-card px-5 py-4">
              <NoteEditor
                content={draftContent}
                onChange={setDraftContent}
                onPickCardLink={() => setPickerOpen(true)}
                pendingLink={pendingCardLink}
                onConsumedLink={() => setPendingCardLink(null)}
              />
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-[13px] text-ink-400 px-5">
            Select a note, or hit{" "}
            <span className="font-semibold text-ink-600">+ New</span> to create
            one.
          </div>
        )}
      </section>

      {pickerOpen && (
        <CardLinkPicker
          workspaceId={workspaceId}
          workspaceSlug={workspaceSlug}
          onClose={() => setPickerOpen(false)}
          onPick={(href, label) => setPendingCardLink({ href, label })}
        />
      )}
    </main>
  );
}

// ——— Rail helpers ———

function NoteGroup({
  label,
  icon,
  notes,
  selectedId,
  onSelect,
  folderName,
  onRenameFolder,
  onDeleteFolder,
}: {
  label: string;
  icon: React.ReactNode;
  notes: NoteRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  folderName?: string | null;
  onRenameFolder?: (next: string) => Promise<void>;
  onDeleteFolder?: () => Promise<void>;
}) {
  const editable = !!folderName;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(folderName ?? "");

  async function saveRename() {
    const next = draft.trim();
    setEditing(false);
    if (!next || next === folderName) return;
    await onRenameFolder?.(next);
  }

  return (
    <div className="group/grp">
      <div className="flex items-center gap-1.5 px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-500">
        {icon}
        {editing ? (
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={saveRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void saveRename();
              } else if (e.key === "Escape") {
                setDraft(folderName ?? "");
                setEditing(false);
              }
            }}
            className="bg-white border border-ink-200 rounded px-1 py-0 text-[10px] uppercase font-bold tracking-wider text-ink-700 outline-none focus:border-indigo-600"
          />
        ) : (
          <span>{label}</span>
        )}
        <span className="text-ink-400 font-medium">{notes.length}</span>
        {editable && !editing && (
          <span className="ml-auto opacity-0 group-hover/grp:opacity-100 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setEditing(true)}
              title="Rename folder"
              className="p-0.5 hover:text-indigo-600"
            >
              <I.Pencil size={11} />
            </button>
            <button
              type="button"
              onClick={() => void onDeleteFolder?.()}
              title="Delete folder"
              className="p-0.5 hover:text-rose-500"
            >
              <I.X size={11} />
            </button>
          </span>
        )}
      </div>
      <ul className="space-y-0.5">
        {notes.map((n) => (
          <li key={n.id}>
            <button
              type="button"
              onClick={() => onSelect(n.id)}
              className={`w-full text-left rounded-md px-2 py-1.5 transition ${
                selectedId === n.id
                  ? "bg-indigo-600/10 text-indigo-700"
                  : "hover:bg-ink-50 text-ink-800"
              }`}
            >
              <div className="text-[13px] font-semibold truncate flex items-center gap-1.5">
                {n.isPinned && (
                  <I.Pin size={10} className="text-amber-500 flex-shrink-0" />
                )}
                {n.title}
              </div>
              <div className="text-[10.5px] text-ink-500 truncate">
                Edited {timeAgo(n.updatedAt)} · {n.author.name}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function allFolderNames(notes: NoteRow[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const n of notes) {
    if (n.folder && !seen.has(n.folder)) {
      seen.add(n.folder);
      list.push(n.folder);
    }
  }
  return list.sort((a, b) => a.localeCompare(b));
}

function FolderPicker({
  current,
  folders,
  onChange,
}: {
  current: string | null;
  folders: string[];
  onChange: (next: string | null) => void;
}) {
  const [open, setOpen] = useState(false);

  function chooseNew() {
    const name = window.prompt("Folder name");
    if (name === null) return;
    const trimmed = name.trim();
    setOpen(false);
    onChange(trimmed === "" ? null : trimmed);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Move to folder"
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-700 bg-white border border-ink-200 hover:border-ink-300 rounded-md px-2.5 py-1.5"
      >
        <I.Folder size={13} className="text-ink-400" />
        {current ?? "Uncategorized"}
        <I.Chevron size={11} className="text-ink-400" />
      </button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-[calc(100%+4px)] z-40 w-48 bg-white rounded-lg shadow-modal border border-ink-200 overflow-hidden py-1 max-h-[260px] overflow-y-auto">
            <button
              type="button"
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-[12.5px] text-left hover:bg-ink-50 ${
                current === null ? "bg-indigo-50 text-indigo-700" : "text-ink-800"
              }`}
            >
              <I.Folder size={12} className="text-ink-400" />
              Uncategorized
              {current === null && (
                <I.Check size={11} className="ml-auto text-indigo-600" />
              )}
            </button>
            {folders.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  onChange(f);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-[12.5px] text-left hover:bg-ink-50 ${
                  current === f ? "bg-indigo-50 text-indigo-700" : "text-ink-800"
                }`}
              >
                <I.Folder size={12} className="text-ink-400" />
                {f}
                {current === f && (
                  <I.Check size={11} className="ml-auto text-indigo-600" />
                )}
              </button>
            ))}
            <div className="border-t border-ink-100 mt-1 pt-1">
              <button
                type="button"
                onClick={chooseNew}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[12.5px] text-indigo-600 hover:bg-ink-50"
              >
                <I.PlusSm /> New folder…
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function sortNotes(list: NoteRow[]): NoteRow[] {
  return [...list].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return (
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  });
}

function groupNotes(notes: NoteRow[]): {
  pinned: NoteRow[];
  folders: [string | null, NoteRow[]][];
} {
  const pinned = notes.filter((n) => n.isPinned);
  const rest = notes.filter((n) => !n.isPinned);
  const folderMap = new Map<string | null, NoteRow[]>();
  for (const n of rest) {
    const key = n.folder ?? null;
    const arr = folderMap.get(key);
    if (arr) arr.push(n);
    else folderMap.set(key, [n]);
  }
  // Sort: named folders first (alpha), Uncategorized last.
  const folders: [string | null, NoteRow[]][] = [];
  folderMap.forEach((list, key) => folders.push([key, list]));
  folders.sort(([a], [b]) => {
    if (a === null && b !== null) return 1;
    if (b === null && a !== null) return -1;
    return (a ?? "").localeCompare(b ?? "");
  });
  return { pinned, folders };
}
