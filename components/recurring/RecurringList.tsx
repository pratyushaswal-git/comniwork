"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";
import { AvatarStack } from "@/components/ui/Avatar";
import { useDialogs } from "@/components/ui/DialogProvider";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { apiPatch, apiPost } from "@/lib/api-client";
import type { RecurringRow } from "@/lib/data/cards";
import {
  RECURRING_LABELS,
  RECURRING_RULES,
  type RecurringRule,
} from "@/lib/recurring-rules";

// Accent colors per rule — the friendly names themselves come from the
// shared lib/recurring-rules.ts (single source of truth; previously
// duplicated here with a diverging "1st of month" label).
const RULE_COLORS: Record<RecurringRule, string> = {
  DAILY: "#4F46E5",
  EVERY_MONDAY: "#3B82F6",
  WEEKLY: "#0EA5E9",
  BIWEEKLY: "#10B981",
  MONTHLY: "#F59E0B",
  FIRST_OF_MONTH: "#8B5CF6",
};

function RuleBadge({ rule }: { rule: string | null }) {
  const known = rule ? RECURRING_LABELS[rule as RecurringRule] : undefined;
  const color = rule ? RULE_COLORS[rule as RecurringRule] : undefined;
  const meta = known
    ? { name: known, color: color ?? "#64748B" }
    : { name: rule ?? "—", color: "#64748B" };
  return (
    <span
      style={{ background: meta.color + "14", color: meta.color }}
      className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold rounded-md px-2 py-1"
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: meta.color }}
      />
      {meta.name}
    </span>
  );
}

function StatusPill({ paused }: { paused: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold rounded-full px-2 py-0.5 ${
        paused
          ? "bg-ink-100 text-ink-500"
          : "bg-emerald-500/10 text-emerald-600"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          paused ? "bg-ink-400" : "bg-emerald-500"
        }`}
      />
      {paused ? "Paused" : "Active"}
    </div>
  );
}

function lastRunLabel(iso: string | null): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface Counts {
  all: number;
  active: number;
  paused: number;
}

export function RecurringList({
  rows,
  counts,
}: {
  rows: RecurringRow[];
  counts: Counts;
}) {
  const router = useRouter();
  const { confirm } = useDialogs();
  const [tab, setTab] = useState<"all" | "active" | "paused">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [runMessage, setRunMessage] = useState<string | null>(null);

  const filtered = rows.filter((r) =>
    tab === "all"
      ? true
      : tab === "active"
        ? !r.recurringPaused
        : r.recurringPaused,
  );

  async function togglePaused(row: RecurringRow) {
    if (busyId) return;
    setBusyId(row.id);
    const res = await apiPatch(`/api/cards/${row.id}`, {
      recurringPaused: !row.recurringPaused,
    });
    setBusyId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  async function updateRule(row: RecurringRow, rule: string) {
    if (busyId) return;
    setBusyId(row.id);
    const res = await apiPatch(`/api/cards/${row.id}`, {
      recurringRule: rule,
    });
    setBusyId(null);
    setEditingRuleId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  async function stopRecurring(row: RecurringRow) {
    if (busyId) return;
    const ok = await confirm({
      title: "Stop recurrence?",
      message: `"${row.title}" will no longer spawn new cards.`,
      confirmLabel: "Stop",
      destructive: true,
    });
    if (!ok) return;
    setBusyId(row.id);
    const res = await apiPatch(`/api/cards/${row.id}`, {
      isRecurring: false,
      recurringRule: null,
    });
    setBusyId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  async function runNow() {
    if (running) return;
    setRunning(true);
    setRunMessage(null);
    const res = await apiPost<{
      spawned: number;
      evaluated: number;
      skippedLive: number;
    }>("/api/recurring/run", {});
    setRunning(false);
    if (res.error || !res.data) {
      toast.error(res.error ?? "Failed to run scheduler.");
      return;
    }
    const { spawned, evaluated, skippedLive } = res.data;
    const parts = [
      spawned === 0
        ? `Evaluated ${evaluated}, nothing was due.`
        : `Spawned ${spawned} new card${spawned === 1 ? "" : "s"}.`,
    ];
    if (skippedLive > 0) {
      parts.push(
        `${skippedLive} already ${skippedLive === 1 ? "has" : "have"} a card on the board.`,
      );
    }
    setRunMessage(parts.join(" "));
    router.refresh();
  }

  return (
    <>
      {/* Tabs + Run now */}
      <div className="flex items-center justify-between mt-6 border-b border-ink-200 flex-wrap gap-3">
        <div className="flex items-center gap-1">
          {(["all", "active", "paused"] as const).map((t) => (
            <button
              key={t}
              type="button"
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
        <div className="flex items-center gap-2 pb-2">
          {runMessage && (
            <span className="text-[11.5px] text-ink-500">{runMessage}</span>
          )}
          <button
            type="button"
            onClick={runNow}
            disabled={running}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold rounded-md border border-indigo-200 text-indigo-600 hover:bg-indigo-600/5 px-2.5 py-1.5 disabled:opacity-60"
          >
            <I.Play size={12} /> {running ? "Running…" : "Run scheduler now"}
          </button>
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-surface border border-ink-200 rounded-xl shadow-card overflow-hidden mt-4">
        <div className="grid grid-cols-[2fr_1.2fr_1fr_1fr_1.2fr_auto] gap-4 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-ink-500 bg-ink-50 border-b border-ink-200">
          <div>Task</div>
          <div>Recurrence</div>
          <div>Assignees</div>
          <div>Last Spawned</div>
          <div>Next instance</div>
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
                  <Link
                    href={`/${r.workspaceSlug}/boards/${r.boardId}?card=${r.id}`}
                    className="text-[14px] font-semibold text-ink-900 truncate hover:text-indigo-600"
                  >
                    {r.title}
                  </Link>
                </div>
                <div className="ml-5 mt-1">
                  <PriorityBadge priority={r.priority} />
                </div>
              </div>
              <div>
                {editingRuleId === r.id ? (
                  <select
                    autoFocus
                    defaultValue={r.recurringRule ?? "WEEKLY"}
                    onBlur={() => setEditingRuleId(null)}
                    onChange={(e) => void updateRule(r, e.target.value)}
                    className="bg-surface border border-ink-200 rounded px-2 py-1 text-[12px]"
                  >
                    {RECURRING_RULES.map((k) => (
                      <option key={k} value={k}>
                        {RECURRING_LABELS[k]}
                      </option>
                    ))}
                  </select>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingRuleId(r.id)}
                    title="Change rule"
                    className="hover:opacity-75"
                  >
                    <RuleBadge rule={r.recurringRule} />
                  </button>
                )}
              </div>
              <div>
                {r.assignees.length > 0 ? (
                  <AvatarStack members={r.assignees} size={22} max={4} />
                ) : (
                  <span className="inline-flex items-center gap-1 text-[12px] text-ink-400 border border-dashed border-ink-300 rounded-md px-2 py-1">
                    <I.User size={11} /> Unassigned
                  </span>
                )}
              </div>
              <div className="text-[12.5px] text-ink-700">
                <div className="font-medium">{lastRunLabel(r.lastRecurredAt)}</div>
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium text-ink-800 truncate flex items-center gap-1.5">
                  <I.Board size={12} className="text-ink-400" />
                  {r.boardName}
                </div>
                <div className="text-[11px] text-ink-400 ml-4">
                  {r.archivedAt
                    ? `Next: ${r.recurringRule ? RECURRING_LABELS[r.recurringRule as RecurringRule] ?? r.recurringRule : "—"}`
                    : `On the board now (${r.columnName})`}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <StatusPill paused={r.recurringPaused} />
                <button
                  type="button"
                  onClick={() => togglePaused(r)}
                  disabled={busyId === r.id}
                  title={r.recurringPaused ? "Resume" : "Pause"}
                  className={`p-1.5 rounded-md border disabled:opacity-50 ${
                    r.recurringPaused
                      ? "border-indigo-200 text-indigo-600 hover:bg-indigo-600/5"
                      : "border-ink-200 text-ink-600 hover:bg-ink-50"
                  }`}
                >
                  {r.recurringPaused ? (
                    <I.Play size={13} />
                  ) : (
                    <I.Pause size={13} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => stopRecurring(r)}
                  disabled={busyId === r.id}
                  className="text-[12px] font-medium text-ink-500 hover:text-rose-500 disabled:opacity-50"
                  title="Stop recurrence (keeps the card, removes its schedule)"
                >
                  Stop
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center text-sm text-ink-400 py-10">
              No {tab === "all" ? "recurring" : tab} tasks.
            </div>
          )}
        </div>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3 mt-4">
        {filtered.map((r) => (
          <div
            key={r.id}
            className="bg-surface border border-ink-200 rounded-xl shadow-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <I.Repeat
                    size={13}
                    className="text-indigo-600 flex-shrink-0"
                  />
                  <Link
                    href={`/${r.workspaceSlug}/boards/${r.boardId}?card=${r.id}`}
                    className="text-[14px] font-semibold text-ink-900 hover:text-indigo-600"
                  >
                    {r.title}
                  </Link>
                </div>
                <div className="mt-1.5">
                  <PriorityBadge priority={r.priority} />
                </div>
              </div>
              <StatusPill paused={r.recurringPaused} />
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3.5 text-[12px]">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                  Recurrence
                </div>
                <RuleBadge rule={r.recurringRule} />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                  Assignees
                </div>
                {r.assignees.length > 0 ? (
                  <AvatarStack members={r.assignees} size={20} max={4} />
                ) : (
                  <span className="text-ink-400">Unassigned</span>
                )}
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                  Last Spawned
                </div>
                <div className="font-medium text-ink-700">
                  {lastRunLabel(r.lastRecurredAt)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1">
                  Next instance
                </div>
                <div className="font-medium text-ink-800 flex items-center gap-1">
                  <I.Board size={12} className="text-ink-400" />
                  {r.archivedAt ? "Pending" : "On the board"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-ink-100">
              <button
                type="button"
                onClick={() => togglePaused(r)}
                disabled={busyId === r.id}
                className={`inline-flex items-center gap-1.5 text-[12px] font-medium rounded-md border px-2.5 py-1.5 disabled:opacity-50 ${
                  r.recurringPaused
                    ? "border-indigo-200 text-indigo-600 hover:bg-indigo-600/5"
                    : "border-ink-200 text-ink-600 hover:bg-ink-50"
                }`}
              >
                {r.recurringPaused ? <I.Play size={13} /> : <I.Pause size={13} />}
                {r.recurringPaused ? "Resume" : "Pause"}
              </button>
              <button
                type="button"
                onClick={() => stopRecurring(r)}
                className="text-[12px] font-medium text-ink-500 hover:text-rose-500 ml-auto"
              >
                Stop
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-sm text-ink-400 py-10">
            No {tab === "all" ? "recurring" : tab} tasks.
          </div>
        )}
      </div>
    </>
  );
}
