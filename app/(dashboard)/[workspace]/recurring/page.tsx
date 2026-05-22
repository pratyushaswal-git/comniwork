"use client";

import { useState } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { TEAM_MAP } from "@/lib/mock-data";
import type { Priority } from "@/types";

interface RecurringRow {
  id: string;
  title: string;
  rule: string;
  ruleColor: string;
  assignee: string | null;
  next: string;
  board: string;
  column: string;
  active: boolean;
  priority: Priority;
}

const INITIAL_ROWS: RecurringRow[] = [
  {
    id: "r1",
    title: "Send weekly report to client",
    rule: "Every Friday",
    ruleColor: "#4F46E5",
    assignee: "maya",
    next: "Fri, May 23",
    board: "Client Projects",
    column: "To Do",
    active: true,
    priority: "HIGH",
  },
  {
    id: "r2",
    title: "Team sync meeting prep",
    rule: "Every Monday",
    ruleColor: "#3B82F6",
    assignee: null,
    next: "Mon, May 26",
    board: "Client Projects",
    column: "Backlog",
    active: true,
    priority: "LOW",
  },
  {
    id: "r3",
    title: "Monthly invoicing batch",
    rule: "1st of every month",
    ruleColor: "#8B5CF6",
    assignee: "alex",
    next: "Sun, Jun 1",
    board: "Operations",
    column: "To Do",
    active: true,
    priority: "MEDIUM",
  },
  {
    id: "r4",
    title: "Backup client deliverables",
    rule: "Every 2 weeks",
    ruleColor: "#10B981",
    assignee: "dev",
    next: "Thu, May 29",
    board: "Operations",
    column: "To Do",
    active: false,
    priority: "LOW",
  },
  {
    id: "r5",
    title: "Quarterly retainer review",
    rule: "Every 3 months",
    ruleColor: "#F59E0B",
    assignee: "sam",
    next: "Sun, Jun 30",
    board: "Client Projects",
    column: "Review",
    active: true,
    priority: "HIGH",
  },
  {
    id: "r6",
    title: "Social calendar refresh",
    rule: "Every 2 weeks",
    ruleColor: "#F43F5E",
    assignee: "sam",
    next: "Mon, Jun 2",
    board: "Marketing",
    column: "To Do",
    active: true,
    priority: "MEDIUM",
  },
];

function RuleBadge({ rule, color }: { rule: string; color: string }) {
  return (
    <span
      style={{ background: color + "14", color }}
      className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold rounded-md px-2 py-1"
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: color }}
      />
      {rule}
    </span>
  );
}

function StatusPill({ active }: { active: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold rounded-full px-2 py-0.5 ${
        active
          ? "bg-emerald-500/10 text-emerald-600"
          : "bg-ink-100 text-ink-500"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-ink-400"
        }`}
      />
      {active ? "Active" : "Paused"}
    </div>
  );
}

export default function RecurringPage() {
  const [tab, setTab] = useState<"all" | "active" | "paused">("all");
  const [rows, setRows] = useState<RecurringRow[]>(INITIAL_ROWS);

  const filtered = rows.filter((r) =>
    tab === "all" ? true : tab === "active" ? r.active : !r.active,
  );
  const counts = {
    all: rows.length,
    active: rows.filter((r) => r.active).length,
    paused: rows.filter((r) => !r.active).length,
  };

  const toggle = (id: string) =>
    setRows((rs) =>
      rs.map((r) => (r.id === id ? { ...r, active: !r.active } : r)),
    );

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-7">
        {/* Header */}
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12px] text-ink-500 mb-1">
              <span className="w-3.5 h-3.5 rounded bg-indigo-600 text-white text-[8px] font-bold inline-flex items-center justify-center">
                S
              </span>
              Spark Agency
            </div>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight inline-flex items-center gap-3 flex-wrap">
              Recurring Tasks
              <span className="text-[12px] font-semibold text-indigo-600 bg-indigo-600/10 rounded-md px-2 py-1">
                {counts.active} active
              </span>
            </h1>
            <p className="text-sm text-ink-500 mt-1">
              Tasks that automatically generate on a schedule, dropping into the
              right board and column.
            </p>
          </div>
          <button className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg px-3.5 py-2 shadow-card">
            <I.Plus size={16} /> Create Recurring Task
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mt-6 border-b border-ink-200">
          {(["all", "active", "paused"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-2 text-[13px] font-semibold capitalize border-b-2 -mb-px transition ${
                tab === t
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-ink-500 hover:text-ink-800"
              }`}
            >
              {t}{" "}
              <span className="text-ink-400 font-medium ml-1">{counts[t]}</span>
            </button>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block bg-white border border-ink-200 rounded-xl shadow-card overflow-hidden mt-4">
          <div className="grid grid-cols-[2fr_1.2fr_1fr_1fr_1.2fr_auto] gap-4 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-ink-500 bg-ink-50 border-b border-ink-200">
            <div>Task</div>
            <div>Recurrence</div>
            <div>Assignee</div>
            <div>Next Due</div>
            <div>Drops Into</div>
            <div className="text-right pr-1">Status</div>
          </div>
          <div className="divide-y divide-ink-100">
            {filtered.map((r) => (
              <div
                key={r.id}
                className="grid grid-cols-[2fr_1.2fr_1fr_1fr_1.2fr_auto] gap-4 px-5 py-3.5 items-center hover:bg-ink-50/60 transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <I.Repeat
                      size={13}
                      className="text-indigo-600 flex-shrink-0"
                    />
                    <span className="text-[14px] font-semibold text-ink-900 truncate">
                      {r.title}
                    </span>
                  </div>
                  <div className="ml-5 mt-1">
                    <PriorityBadge priority={r.priority} />
                  </div>
                </div>
                <div>
                  <RuleBadge rule={r.rule} color={r.ruleColor} />
                </div>
                <div>
                  {r.assignee ? (
                    <div className="flex items-center gap-2">
                      <Avatar member={r.assignee} size={22} />
                      <span className="text-[12.5px] font-medium text-ink-700">
                        {TEAM_MAP[r.assignee]?.name}
                      </span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12px] text-ink-400 border border-dashed border-ink-300 rounded-md px-2 py-1">
                      <I.User size={11} /> Unassigned
                    </span>
                  )}
                </div>
                <div className="text-[12.5px] text-ink-700">
                  <div className="font-medium">{r.next}</div>
                  <div className="text-[11px] text-ink-400">in 2 days</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium text-ink-800 truncate flex items-center gap-1.5">
                    <I.Board size={12} className="text-ink-400" />
                    {r.board}
                  </div>
                  <div className="text-[11px] text-ink-400 ml-4">
                    → {r.column}
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <StatusPill active={r.active} />
                  <button
                    onClick={() => toggle(r.id)}
                    title={r.active ? "Pause" : "Resume"}
                    className={`p-1.5 rounded-md border ${
                      r.active
                        ? "border-ink-200 text-ink-600 hover:bg-ink-50"
                        : "border-indigo-200 text-indigo-600 hover:bg-indigo-600/5"
                    }`}
                  >
                    {r.active ? <I.Pause size={13} /> : <I.Play size={13} />}
                  </button>
                  <button className="text-[12px] font-medium text-indigo-600 hover:underline">
                    Edit
                  </button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center text-sm text-ink-400 py-10">
                Nothing here yet.
              </div>
            )}
          </div>
        </div>

        {/* Mobile card list */}
        <div className="md:hidden space-y-3 mt-4">
          {filtered.map((r) => (
            <div
              key={r.id}
              className="bg-white border border-ink-200 rounded-xl shadow-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <I.Repeat
                      size={13}
                      className="text-indigo-600 flex-shrink-0"
                    />
                    <span className="text-[14px] font-semibold text-ink-900">
                      {r.title}
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <PriorityBadge priority={r.priority} />
                  </div>
                </div>
                <StatusPill active={r.active} />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-3.5 text-[12px]">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                    Recurrence
                  </div>
                  <RuleBadge rule={r.rule} color={r.ruleColor} />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                    Assignee
                  </div>
                  {r.assignee ? (
                    <div className="flex items-center gap-1.5">
                      <Avatar member={r.assignee} size={20} />
                      <span className="font-medium text-ink-700">
                        {TEAM_MAP[r.assignee]?.name}
                      </span>
                    </div>
                  ) : (
                    <span className="text-ink-400">Unassigned</span>
                  )}
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                    Next Due
                  </div>
                  <div className="font-medium text-ink-700">{r.next}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                    Drops Into
                  </div>
                  <div className="font-medium text-ink-800 flex items-center gap-1">
                    <I.Board size={12} className="text-ink-400" />
                    {r.board}
                  </div>
                  <div className="text-[11px] text-ink-400">→ {r.column}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-ink-100">
                <button
                  onClick={() => toggle(r.id)}
                  className={`inline-flex items-center gap-1.5 text-[12px] font-medium rounded-md border px-2.5 py-1.5 ${
                    r.active
                      ? "border-ink-200 text-ink-600 hover:bg-ink-50"
                      : "border-indigo-200 text-indigo-600 hover:bg-indigo-600/5"
                  }`}
                >
                  {r.active ? <I.Pause size={13} /> : <I.Play size={13} />}
                  {r.active ? "Pause" : "Resume"}
                </button>
                <button className="text-[12px] font-medium text-indigo-600 hover:underline ml-auto">
                  Edit
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center text-sm text-ink-400 py-10">
              Nothing here yet.
            </div>
          )}
        </div>

        <div className="text-[11px] text-ink-500 mt-4 text-center">
          Recurring tasks auto-generate at midnight in your workspace timezone
          (UTC−05:00).
        </div>
      </div>
    </main>
  );
}
