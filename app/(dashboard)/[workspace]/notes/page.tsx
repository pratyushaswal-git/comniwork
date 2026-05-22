"use client";

import { useState, type ReactNode } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";

interface Note {
  id: string;
  folder: string;
  title: string;
  preview: string;
  updated: string;
  by: string;
  pinned: boolean;
}

const NOTE_LIST: Note[] = [
  {
    id: "n1",
    folder: "sops",
    title: "Client Onboarding SOP",
    preview:
      "Standard checklist for new client kickoff — kickoff call, brief, access...",
    updated: "2h ago",
    by: "maya",
    pinned: true,
  },
  {
    id: "n2",
    folder: "sops",
    title: "Weekly Report Template",
    preview:
      "Send every Friday by 5pm. Highlights, blockers, next week...",
    updated: "1d ago",
    by: "alex",
    pinned: false,
  },
  {
    id: "n3",
    folder: "briefs",
    title: "Acme Corp — Brand v2",
    preview:
      "Refresh of identity, palette, and homepage. Discovery findings, mood...",
    updated: "3d ago",
    by: "riya",
    pinned: true,
  },
  {
    id: "n4",
    folder: "briefs",
    title: "Nimbus Studio brief",
    preview:
      "Scope: marketing site + dashboard. Phase 1 covers discovery and IA...",
    updated: "5d ago",
    by: "dev",
    pinned: false,
  },
  {
    id: "n5",
    folder: "meetings",
    title: "Spark Sync — May 14",
    preview:
      "Attendees: Alex, Maya, Riya, Sam. Topics: Q3 planning, hiring...",
    updated: "1w ago",
    by: "sam",
    pinned: false,
  },
];

const FOLDERS = [
  { id: "sops", name: "SOPs", count: 3, icon: "folder" as const },
  { id: "briefs", name: "Client Briefs", count: 5, icon: "folder" as const },
  { id: "meetings", name: "Meeting Notes", count: 8, icon: "folder" as const },
  { id: "pinned", name: "Pinned", count: 2, icon: "pin" as const },
  { id: "all", name: "All Notes", count: 18, icon: "all" as const },
];

function ToolBtn({ icon, active }: { icon: ReactNode; active?: boolean }) {
  return (
    <button
      className={`p-1.5 rounded ${
        active
          ? "bg-indigo-600/10 text-indigo-600"
          : "hover:bg-ink-100 text-ink-600"
      }`}
    >
      {icon}
    </button>
  );
}

export default function NotesPage() {
  const [activeFolder, setActiveFolder] = useState("sops");
  const [activeNote, setActiveNote] = useState("n1");
  const [mobileView, setMobileView] = useState<"list" | "editor">("list");

  const visibleNotes = NOTE_LIST.filter((n) =>
    activeFolder === "all"
      ? true
      : activeFolder === "pinned"
        ? n.pinned
        : n.folder === activeFolder,
  );
  const folderName =
    FOLDERS.find((f) => f.id === activeFolder)?.name ?? "All Notes";

  return (
    <div className="flex-1 flex min-h-0">
      {/* Notes list panel */}
      <div
        className={`${
          mobileView === "editor" ? "hidden" : "flex"
        } md:flex w-full md:w-[280px] flex-shrink-0 bg-ink-100/60 border-r border-ink-200 flex-col min-h-0`}
      >
        <div className="p-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink-900">Notes</h2>
          <button className="inline-flex items-center gap-1 text-[11px] font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md px-2 py-1">
            <I.PlusSm /> New
          </button>
        </div>
        <div className="px-3 pb-2">
          <div className="relative">
            <I.Search
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              placeholder="Search notes…"
              className="w-full text-[12.5px] bg-white border border-ink-200 focus:border-indigo-600 rounded-md pl-7 pr-2 py-1.5 outline-none"
            />
          </div>
        </div>

        {/* Folder list */}
        <div className="px-2 mt-1 space-y-0.5">
          {FOLDERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFolder(f.id)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[12.5px] transition ${
                activeFolder === f.id
                  ? "bg-white text-ink-900 shadow-card font-semibold"
                  : "text-ink-600 hover:bg-white/60"
              }`}
            >
              {f.icon === "folder" && (
                <I.Folder size={14} className="text-amber-500" />
              )}
              {f.icon === "pin" && (
                <I.Pin size={14} className="text-indigo-600" />
              )}
              {f.icon === "all" && (
                <I.Hash size={14} className="text-ink-500" />
              )}
              <span className="flex-1 text-left">{f.name}</span>
              <span className="text-[10px] text-ink-500">{f.count}</span>
            </button>
          ))}
        </div>

        <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 px-4 mt-4 mb-1">
          In {folderName}
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5 min-h-0">
          {visibleNotes.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                setActiveNote(n.id);
                setMobileView("editor");
              }}
              className={`w-full text-left rounded-md p-2.5 transition ${
                activeNote === n.id ? "bg-white shadow-card" : "hover:bg-white/60"
              }`}
            >
              <div className="flex items-center gap-1.5">
                {n.pinned && (
                  <I.Pin
                    size={11}
                    className="text-indigo-600 flex-shrink-0"
                  />
                )}
                <span className="text-[13px] font-semibold text-ink-900 truncate flex-1">
                  {n.title}
                </span>
              </div>
              <div className="text-[11px] text-ink-500 mt-0.5 clamp-2">
                {n.preview}
              </div>
              <div className="text-[10px] text-ink-400 mt-1.5">
                {n.updated}
              </div>
            </button>
          ))}
          {visibleNotes.length === 0 && (
            <div className="text-center text-[12px] text-ink-400 py-8">
              No notes in this folder.
            </div>
          )}
        </div>
      </div>

      {/* Editor */}
      <div
        className={`${
          mobileView === "list" ? "hidden" : "flex"
        } md:flex flex-1 flex-col min-w-0 min-h-0 bg-white`}
      >
        {/* Toolbar */}
        <div className="px-4 sm:px-8 pt-4 sm:pt-6 pb-3 border-b border-ink-100 flex items-center gap-1 text-ink-600 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setMobileView("list")}
            className="md:hidden p-1.5 rounded hover:bg-ink-100 text-ink-600 mr-1"
          >
            <I.ChevL size={16} />
          </button>
          <ToolBtn icon={<I.Bold size={15} />} />
          <ToolBtn icon={<I.Italic size={15} />} />
          <div className="w-px h-5 bg-ink-200 mx-1" />
          <ToolBtn icon={<I.H1 size={15} />} />
          <ToolBtn icon={<I.H2 size={15} />} />
          <div className="w-px h-5 bg-ink-200 mx-1" />
          <ToolBtn icon={<I.List size={15} />} active />
          <ToolBtn icon={<I.ListOl size={15} />} />
          <ToolBtn icon={<I.Table size={15} />} />
          <ToolBtn icon={<I.Code size={15} />} />
          <ToolBtn icon={<I.Link size={15} />} />
          <div className="ml-auto flex items-center gap-1">
            <button className="text-[12px] font-medium text-ink-500 hover:text-ink-800 inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-ink-100">
              <I.Pin size={13} /> Pinned
            </button>
            <button className="p-1.5 rounded hover:bg-ink-100 text-ink-500">
              <I.Dots size={15} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 sm:py-7 min-h-0">
          <div className="max-w-[820px]">
            <input
              defaultValue="Client Onboarding SOP"
              className="editable-title w-full text-[26px] sm:text-[34px] font-bold tracking-tight bg-transparent border-none outline-none leading-tight"
            />
            <div className="text-[12px] text-ink-500 mt-2">
              📁 SOPs · Updated 2 hours ago
            </div>

            <article className="mt-7 text-[15px] leading-[1.75] text-ink-800 space-y-5">
              <p>
                This SOP covers the first two weeks after a new client signs.
                The goal is to make discovery, access, and kickoff feel
                effortless — and to make sure every team member has the context
                they need before week 3.
              </p>

              <h2 className="text-[20px] font-bold text-ink-900 mt-7 mb-2 tracking-tight">
                1. Pre-kickoff (Day 0–2)
              </h2>
              <ul className="list-disc pl-6 space-y-1.5">
                <li>Send signed SoW and welcome email within 24h of close.</li>
                <li>
                  Create workspace folder under{" "}
                  <code className="font-mono text-[13px] bg-ink-100 px-1.5 py-0.5 rounded">
                    /Clients/&lt;Name&gt;/
                  </code>
                  .
                </li>
                <li>Share the intake form. Set reminder for 48h follow-up.</li>
                <li>Invite client primary to Spark Agency workspace.</li>
              </ul>

              <h2 className="text-[20px] font-bold text-ink-900 mt-7 mb-2 tracking-tight">
                2. Kickoff call (Day 3–5)
              </h2>
              <ul className="list-disc pl-6 space-y-1.5">
                <li>
                  Confirm decision makers, working hours, and channel of choice.
                </li>
                <li>Walk through the project plan and milestones.</li>
                <li>Agree on cadence: weekly Friday report + biweekly sync.</li>
              </ul>

              <blockquote className="border-l-4 border-indigo-600 bg-indigo-600/[.04] px-4 py-3 rounded-r-md text-[14px] text-ink-700">
                <strong className="font-semibold">Tip:</strong> always record
                the kickoff and drop the link into the Meeting Notes folder for
                this client.
              </blockquote>

              <h2 className="text-[20px] font-bold text-ink-900 mt-7 mb-2 tracking-tight">
                3. First deliverable (Week 2)
              </h2>
              <ol className="list-decimal pl-6 space-y-1.5">
                <li>Define a clear scope for the first deliverable.</li>
                <li>Lock review windows and approval criteria.</li>
                <li>Ship internal pre-review before sending to client.</li>
              </ol>
            </article>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-8 py-3 border-t border-ink-200 flex items-center justify-between gap-3 text-[12px] text-ink-500 bg-ink-50/50 flex-wrap">
          <div className="flex items-center gap-2">
            <Avatar member="maya" size={20} />
            Last edited by{" "}
            <strong className="font-semibold text-ink-700">Maya</strong> · 2
            hours ago
          </div>
          <div className="flex items-center gap-2">
            <span className="text-ink-400">Linked to</span>
            <span className="inline-flex items-center gap-1 bg-white border border-ink-200 rounded-md px-2 py-1 text-ink-700 font-medium">
              <I.Board size={12} /> Client Projects
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
