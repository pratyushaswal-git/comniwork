"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Checkbox } from "@/components/ui/Checkbox";
import { LabelPill } from "@/components/ui/LabelPill";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Toggle } from "@/components/ui/Toggle";
import { Workspace } from "@/components/ui/Workspace";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type {
  CardDetail,
  ChecklistItemView,
  ChecklistView,
} from "@/lib/data/cards";
import type { Priority } from "@/types";

interface CardModalProps {
  cardId: string;
  onClose: () => void;
}

const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const RECURRING_RULES = [
  "DAILY",
  "EVERY_MONDAY",
  "WEEKLY",
  "BIWEEKLY",
  "MONTHLY",
  "FIRST_OF_MONTH",
] as const;
const RECURRING_LABELS: Record<string, string> = {
  DAILY: "Daily",
  EVERY_MONDAY: "Every Monday",
  WEEKLY: "Weekly",
  BIWEEKLY: "Bi-weekly",
  MONTHLY: "Monthly",
  FIRST_OF_MONTH: "1st of every month",
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1.5">
        {label}
      </div>
      {children}
    </div>
  );
}

// Format a Date for an <input type="date"> (yyyy-mm-dd).
function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatDueLabel(iso: string | null): string {
  if (!iso) return "No due date";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function dueState(iso: string | null, columnName: string): "overdue" | "today" | "done" | "normal" {
  if (columnName.toLowerCase() === "done") return "done";
  if (!iso) return "normal";
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  const d = new Date(iso);
  d.setHours(0, 0, 0, 0);
  if (d.getTime() < t.getTime()) return "overdue";
  if (d.getTime() === t.getTime()) return "today";
  return "normal";
}

export function CardModal({ cardId, onClose }: CardModalProps) {
  const router = useRouter();
  const [detail, setDetail] = useState<CardDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Local edit state for free-text fields with debounced auto-save.
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  // Refs for the latest detail (to avoid stale-closure in async callbacks).
  const detailRef = useRef<CardDetail | null>(null);
  detailRef.current = detail;

  // ——— Initial fetch + refetch helper ———
  const refetch = useCallback(async () => {
    const res = await apiGet<CardDetail>(`/api/cards/${cardId}`);
    if (res.error || !res.data) {
      setLoadError(res.error ?? "Failed to load card.");
      return null;
    }
    setDetail(res.data);
    setTitle(res.data.title);
    setDescription(res.data.description ?? "");
    return res.data;
  }, [cardId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  // ——— PATCH helper ———
  const patchCard = useCallback(
    async (
      body: Record<string, unknown>,
      // Optimistic patch applied to detail before the request fires.
      optimistic?: (d: CardDetail) => CardDetail,
    ) => {
      const prev = detailRef.current;
      if (!prev) return;
      if (optimistic) setDetail(optimistic(prev));
      setSaving(true);
      const res = await apiPatch(`/api/cards/${cardId}`, body);
      setSaving(false);
      if (res.error) {
        // Revert by refetching authoritative data.
        await refetch();
        window.alert(res.error);
        return;
      }
      // Trigger a board refresh so the Kanban stays in sync.
      router.refresh();
    },
    [cardId, refetch, router],
  );

  // ——— Esc to close ———
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // ——— Title / description debounce auto-save ———
  useEffect(() => {
    if (!detail || title === detail.title) return;
    const t = setTimeout(() => {
      if (title.trim() && title !== detail.title) {
        void patchCard({ title: title.trim() }, (d) => ({ ...d, title }));
      }
    }, 600);
    return () => clearTimeout(t);
  }, [title, detail, patchCard]);

  useEffect(() => {
    if (!detail) return;
    if ((detail.description ?? "") === description) return;
    const t = setTimeout(() => {
      void patchCard(
        { description: description === "" ? null : description },
        (d) => ({ ...d, description: description === "" ? null : description }),
      );
    }, 600);
    return () => clearTimeout(t);
  }, [description, detail, patchCard]);

  // ——— Checklist progress ———
  const checklistProgress = useMemo(() => {
    if (!detail) return { done: 0, total: 0, pct: 0 };
    let done = 0;
    let total = 0;
    for (const cl of detail.checklists) {
      total += cl.items.length;
      done += cl.items.filter((i) => i.isCompleted).length;
    }
    return {
      done,
      total,
      pct: total === 0 ? 0 : Math.round((done / total) * 100),
    };
  }, [detail]);

  // ——— Loading / error states ———
  if (loadError) {
    return (
      <ModalShell onClose={onClose}>
        <div className="p-10 text-center">
          <div className="text-rose-500 font-semibold">{loadError}</div>
          <button
            onClick={onClose}
            className="mt-4 text-sm text-indigo-600 hover:underline"
          >
            Close
          </button>
        </div>
      </ModalShell>
    );
  }
  if (!detail) {
    return (
      <ModalShell onClose={onClose}>
        <div className="p-12 text-center text-ink-400 text-sm">Loading…</div>
      </ModalShell>
    );
  }

  const due = detail.dueDate;
  const dState = dueState(due, detail.columnName);

  return (
    <ModalShell onClose={onClose}>
      {/* Left panel */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-start justify-between px-5 sm:px-7 pt-6 pb-3">
          <div className="text-[11px] text-ink-500 font-medium flex items-center gap-1 flex-wrap">
            <Workspace
              name={detail.workspaceName}
              size={14}
              color={detail.workspaceColor}
            />
            {detail.workspaceName}
            <I.ChevR size={11} className="text-ink-300" />
            {detail.boardName}
            <I.ChevR size={11} className="text-ink-300" />
            <span className="text-ink-700 font-semibold">
              {detail.columnName}
            </span>
            {saving && (
              <span className="text-ink-400 ml-2 text-[10px]">Saving…</span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-ink-100 text-ink-500 -mt-1 -mr-2 md:hidden"
          >
            <I.X size={18} />
          </button>
        </div>

        <div className="px-5 sm:px-7 pb-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="editable-title w-full text-[22px] sm:text-[26px] font-bold tracking-tight bg-transparent border-none outline-none leading-tight"
          />
          <div className="flex items-center gap-1.5 flex-wrap mt-3">
            <PriorityBadge priority={detail.priority} size="md" />
            {detail.labels.map((l) => (
              <LabelPill key={l.id} label={l} />
            ))}
            {detail.isRecurring && (
              <span className="inline-flex items-center gap-1 text-[11px] text-ink-600 bg-ink-100 rounded-md px-2 py-1 font-medium">
                <I.Repeat size={12} />{" "}
                {detail.recurringPaused ? "Paused" : "Recurring"}
              </span>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-7 pb-6">
          {/* Description */}
          <section className="mt-6">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-2">
              Description
            </h3>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Add a description…"
              className="w-full text-[14px] text-ink-700 leading-relaxed bg-ink-50 focus:bg-white border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg px-3 py-2 outline-none resize-y transition"
            />
          </section>

          {/* Checklists */}
          <ChecklistsSection
            checklists={detail.checklists}
            cardId={detail.id}
            onChanged={refetch}
            progress={checklistProgress}
          />
        </div>
      </div>

      {/* Right panel */}
      <aside className="w-full md:w-[320px] bg-ink-50 border-t md:border-t-0 md:border-l border-ink-200 flex-shrink-0 flex flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
            Details
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-ink-200 text-ink-500"
          >
            <I.X size={16} />
          </button>
        </div>
        <div className="px-5 pb-5 space-y-5 text-[12.5px]">
          <DetailRow label="Assignees">
            <AssigneesEditor
              members={detail.members}
              assignees={detail.assignees}
              onChange={(ids) =>
                patchCard({ assigneeIds: ids }, (d) => ({
                  ...d,
                  assignees: d.members.filter((m) => ids.includes(m.id)),
                }))
              }
            />
          </DetailRow>

          <DetailRow label="Due Date">
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={toDateInputValue(due)}
                onChange={(e) => {
                  const v = e.target.value;
                  const iso = v ? new Date(v + "T00:00:00").toISOString() : null;
                  void patchCard(
                    { dueDate: iso },
                    (d) => ({ ...d, dueDate: iso }),
                  );
                }}
                className="flex-1 bg-white border border-ink-200 hover:border-ink-300 rounded-md px-2 py-1.5 text-[12.5px]"
              />
              {due && (
                <button
                  type="button"
                  onClick={() =>
                    patchCard({ dueDate: null }, (d) => ({
                      ...d,
                      dueDate: null,
                    }))
                  }
                  className="p-1.5 text-ink-400 hover:text-rose-500"
                  title="Clear due date"
                >
                  <I.X size={14} />
                </button>
              )}
            </div>
            <div className="text-[11px] mt-1 ml-0.5">
              {dState === "today" && (
                <span className="text-amber-500 flex items-center gap-1">
                  <I.Clock size={11} /> Due today
                </span>
              )}
              {dState === "overdue" && (
                <span className="text-rose-500 flex items-center gap-1">
                  <I.Clock size={11} /> Overdue
                </span>
              )}
              {dState === "normal" && due && (
                <span className="text-ink-500">{formatDueLabel(due)}</span>
              )}
              {dState === "done" && (
                <span className="text-emerald-500">Completed</span>
              )}
            </div>
          </DetailRow>

          <DetailRow label="Priority">
            <select
              value={detail.priority}
              onChange={(e) => {
                const p = e.target.value as Priority;
                void patchCard({ priority: p }, (d) => ({ ...d, priority: p }));
              }}
              className="w-full bg-white border border-ink-200 hover:border-ink-300 rounded-md px-2 py-1.5 font-medium"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </DetailRow>

          {detail.labels.length > 0 && (
            <DetailRow label="Labels">
              <div className="flex items-center gap-1.5 flex-wrap">
                {detail.labels.map((l) => (
                  <LabelPill key={l.id} label={l} />
                ))}
              </div>
            </DetailRow>
          )}

          <DetailRow label="Recurring">
            <div className="bg-white border border-ink-200 rounded-md p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-ink-800 font-medium inline-flex items-center gap-1.5">
                  <I.Repeat size={13} className="text-indigo-600" />
                  {detail.isRecurring
                    ? detail.recurringPaused
                      ? "Paused"
                      : "Active"
                    : "Off"}
                </span>
                <Toggle
                  on={detail.isRecurring}
                  onChange={(on) =>
                    patchCard(
                      {
                        isRecurring: on,
                        recurringRule:
                          on && !detail.recurringRule ? "WEEKLY" : undefined,
                      },
                      (d) => ({
                        ...d,
                        isRecurring: on,
                        recurringRule:
                          on && !d.recurringRule ? "WEEKLY" : d.recurringRule,
                      }),
                    )
                  }
                />
              </div>
              {detail.isRecurring && (
                <>
                  <select
                    value={detail.recurringRule ?? "WEEKLY"}
                    onChange={(e) =>
                      patchCard(
                        { recurringRule: e.target.value },
                        (d) => ({ ...d, recurringRule: e.target.value }),
                      )
                    }
                    className="mt-2 w-full bg-ink-50 border border-ink-200 rounded px-2 py-1.5"
                  >
                    {RECURRING_RULES.map((r) => (
                      <option key={r} value={r}>
                        {RECURRING_LABELS[r]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      patchCard(
                        { recurringPaused: !detail.recurringPaused },
                        (d) => ({
                          ...d,
                          recurringPaused: !d.recurringPaused,
                        }),
                      )
                    }
                    className="text-[11px] text-ink-500 hover:text-indigo-600 mt-2"
                  >
                    {detail.recurringPaused
                      ? "Resume recurring"
                      : "Pause recurring"}
                  </button>
                </>
              )}
            </div>
          </DetailRow>

          <DetailRow label="Move to column">
            <select
              value={detail.columnId}
              onChange={(e) =>
                patchCard({ columnId: e.target.value }, (d) => ({
                  ...d,
                  columnId: e.target.value,
                  columnName:
                    d.availableColumns.find((c) => c.id === e.target.value)
                      ?.name ?? d.columnName,
                }))
              }
              className="w-full bg-white border border-ink-200 hover:border-ink-300 rounded-md px-2 py-1.5 font-medium"
            >
              {detail.availableColumns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </DetailRow>

          <div className="pt-3 border-t border-ink-200 text-[11px] text-ink-500 leading-relaxed">
            Created {new Date(detail.createdAt).toLocaleDateString()}
          </div>
        </div>
      </aside>
    </ModalShell>
  );
}

function ModalShell({
  onClose,
  children,
}: {
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink-900/50 backdrop-blur-sm anim-fade"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="anim-modal bg-white rounded-2xl shadow-modal w-full max-w-[1080px] max-h-[92dvh] flex flex-col md:flex-row overflow-y-auto"
      >
        {children}
      </div>
    </div>
  );
}

// ——— Assignees editor ———
function AssigneesEditor({
  members,
  assignees,
  onChange,
}: {
  members: { id: string; name: string; color: string }[];
  assignees: { id: string; name: string; color: string }[];
  onChange: (ids: string[]) => void;
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const assignedIds = new Set(assignees.map((a) => a.id));

  function toggle(id: string) {
    const next = assignedIds.has(id)
      ? assignees.filter((a) => a.id !== id).map((a) => a.id)
      : [...assignees.map((a) => a.id), id];
    onChange(next);
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2 flex-wrap">
        {assignees.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => toggle(a.id)}
            className="flex items-center gap-1.5 bg-white border border-ink-200 rounded-md px-1.5 py-1 hover:border-rose-300 group"
            title={`Remove ${a.name}`}
          >
            <Avatar member={a} size={18} />
            <span className="font-medium">{a.name}</span>
            <I.X
              size={11}
              className="text-ink-300 group-hover:text-rose-500"
            />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          className="inline-flex items-center gap-1 text-ink-500 hover:text-indigo-600 border border-dashed border-ink-300 rounded-md px-1.5 py-1 hover:border-indigo-300"
        >
          <I.PlusSm /> Assign
        </button>
      </div>

      {pickerOpen && (
        <div className="absolute z-10 mt-1 bg-white border border-ink-200 rounded-lg shadow-modal w-[220px] max-h-[200px] overflow-y-auto">
          {members.map((m) => {
            const checked = assignedIds.has(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggle(m.id)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-[12.5px] hover:bg-ink-50 ${
                  checked ? "bg-indigo-50" : ""
                }`}
              >
                <Checkbox checked={checked} onChange={() => toggle(m.id)} />
                <Avatar member={m} size={20} />
                <span className="text-ink-800 font-medium">{m.name}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setPickerOpen(false)}
            className="w-full text-[11px] text-ink-500 hover:text-indigo-600 py-1.5 border-t border-ink-100"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

// ——— Checklists section ———
function ChecklistsSection({
  checklists,
  cardId,
  onChanged,
  progress,
}: {
  checklists: ChecklistView[];
  cardId: string;
  onChanged: () => Promise<CardDetail | null>;
  progress: { done: number; total: number; pct: number };
}) {
  const [newChecklistTitle, setNewChecklistTitle] = useState("");
  const [creatingChecklist, setCreatingChecklist] = useState(false);

  async function addChecklist() {
    const title = newChecklistTitle.trim();
    if (!title || creatingChecklist) return;
    setCreatingChecklist(true);
    const res = await apiPost("/api/checklists", { cardId, title });
    setCreatingChecklist(false);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    setNewChecklistTitle("");
    await onChanged();
  }

  return (
    <section className="mt-7">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 inline-flex items-center gap-2">
          <I.Check size={12} /> Checklists
        </h3>
        {progress.total > 0 && (
          <span className="text-[11px] font-semibold text-ink-700">
            {progress.done}/{progress.total} · {progress.pct}%
          </span>
        )}
      </div>

      {progress.total > 0 && (
        <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-indigo-600 transition-all"
            style={{ width: `${progress.pct}%` }}
          />
        </div>
      )}

      <div className="space-y-4">
        {checklists.map((cl) => (
          <ChecklistBlock key={cl.id} checklist={cl} onChanged={onChanged} />
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          value={newChecklistTitle}
          onChange={(e) => setNewChecklistTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void addChecklist();
            }
          }}
          placeholder="New checklist…"
          className="flex-1 text-[12.5px] bg-ink-50 focus:bg-white border border-ink-200 focus:border-indigo-600 rounded-md px-2.5 py-1.5 outline-none"
        />
        <button
          type="button"
          onClick={addChecklist}
          disabled={!newChecklistTitle.trim() || creatingChecklist}
          className="text-[12px] font-semibold rounded-md px-2.5 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5"
        >
          <I.PlusSm /> Add
        </button>
      </div>
    </section>
  );
}

function ChecklistBlock({
  checklist,
  onChanged,
}: {
  checklist: ChecklistView;
  onChanged: () => Promise<CardDetail | null>;
}) {
  const [newItemText, setNewItemText] = useState("");

  async function toggleItem(item: ChecklistItemView) {
    const res = await apiPatch(`/api/checklist-items/${item.id}`, {
      isCompleted: !item.isCompleted,
    });
    if (res.error) {
      window.alert(res.error);
      return;
    }
    await onChanged();
  }

  async function removeItem(item: ChecklistItemView) {
    const res = await apiDelete(`/api/checklist-items/${item.id}`);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    await onChanged();
  }

  async function addItem() {
    const text = newItemText.trim();
    if (!text) return;
    const res = await apiPost("/api/checklist-items", {
      checklistId: checklist.id,
      text,
    });
    if (res.error) {
      window.alert(res.error);
      return;
    }
    setNewItemText("");
    await onChanged();
  }

  async function removeChecklist() {
    if (!window.confirm(`Delete checklist "${checklist.title}"?`)) return;
    const res = await apiDelete(`/api/checklists/${checklist.id}`);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    await onChanged();
  }

  const done = checklist.items.filter((i) => i.isCompleted).length;
  const total = checklist.items.length;

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div className="text-[13px] font-semibold text-ink-800">
          {checklist.title}
          {total > 0 && (
            <span className="text-[11px] text-ink-500 font-medium ml-2">
              {done}/{total}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={removeChecklist}
          className="text-[11px] text-ink-400 hover:text-rose-500"
        >
          Delete
        </button>
      </div>
      <ul className="space-y-0.5">
        {checklist.items.map((item) => (
          <li
            key={item.id}
            className="group flex items-center gap-3 px-2 py-1.5 rounded-md hover:bg-ink-50"
          >
            <Checkbox
              checked={item.isCompleted}
              onChange={() => void toggleItem(item)}
            />
            <span
              onClick={() => void toggleItem(item)}
              className={`flex-1 text-[13.5px] cursor-pointer ${
                item.isCompleted
                  ? "line-through text-ink-400"
                  : "text-ink-800"
              }`}
            >
              {item.text}
            </span>
            <button
              type="button"
              onClick={() => void removeItem(item)}
              className="opacity-0 group-hover:opacity-100 p-1 text-ink-400 hover:text-rose-500"
            >
              <I.X size={13} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-1.5 ml-1 flex items-center gap-2">
        <input
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void addItem();
            }
          }}
          placeholder="Add item…"
          className="flex-1 text-[12.5px] bg-transparent border-b border-ink-100 focus:border-indigo-600 outline-none py-1 px-1"
        />
        <button
          type="button"
          onClick={addItem}
          disabled={!newItemText.trim()}
          className="text-[12px] text-ink-500 hover:text-indigo-600 disabled:opacity-50 inline-flex items-center gap-1"
        >
          <I.PlusSm /> Add
        </button>
      </div>
    </div>
  );
}
