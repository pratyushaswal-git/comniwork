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
import { toast } from "sonner";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Checkbox } from "@/components/ui/Checkbox";
import { useDialogs } from "@/components/ui/DialogProvider";
import { LabelPill } from "@/components/ui/LabelPill";
import { Skeleton } from "@/components/ui/Skeleton";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Toggle } from "@/components/ui/Toggle";
import { Workspace } from "@/components/ui/Workspace";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type {
  ActivityView,
  AttachmentView,
  CardDetail,
  ChecklistItemView,
  ChecklistView,
  CommentView,
} from "@/lib/data/cards";
import { RECURRING_LABELS, RECURRING_RULES } from "@/lib/recurring-rules";
import type { LabelView } from "@/lib/data/view-models";
import type { Priority } from "@/types";

const LABEL_PALETTE = [
  "#4F46E5",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#F43F5E",
  "#8B5CF6",
  "#0EA5E9",
  "#64748B",
];

interface CardModalProps {
  cardId: string;
  onClose: () => void;
}

const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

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
  const { confirm } = useDialogs();
  const [detail, setDetail] = useState<CardDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Local edit state for free-text fields with debounced auto-save.
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [archiving, setArchiving] = useState(false);

  async function handleArchive() {
    if (archiving) return;
    setArchiving(true);
    const res = await apiPost(`/api/cards/${cardId}/archive`);
    setArchiving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Card archived.", {
      action: {
        label: "Undo",
        onClick: () => {
          void apiDelete(`/api/cards/${cardId}/archive`).then((r) => {
            if (r.error) toast.error(r.error);
            router.refresh();
          });
        },
      },
    });
    onClose();
    router.refresh();
  }

  async function handleRestore() {
    if (archiving) return;
    setArchiving(true);
    const res = await apiDelete(`/api/cards/${cardId}/archive`);
    setArchiving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Card restored.");
    await refetch();
    router.refresh();
  }

  async function handleDeleteCard() {
    if (!detail || deleting) return;
    const ok = await confirm({
      title: "Delete card?",
      message: `"${detail.title}" and its checklists, comments, and attachments will be permanently deleted. This can't be undone.`,
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    setDeleting(true);
    const res = await apiDelete(`/api/cards/${cardId}`);
    if (res.error) {
      setDeleting(false);
      toast.error(res.error);
      return;
    }
    onClose();
    router.refresh();
  }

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
        toast.error(res.error);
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
        <CardModalSkeleton />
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
          <div className="flex items-center gap-1 -mt-1 -mr-2">
            {detail.archivedAt ? (
              <button
                type="button"
                onClick={handleRestore}
                disabled={archiving}
                title="Restore card"
                aria-label="Restore card"
                className="p-1.5 rounded-md text-ink-500 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-60"
              >
                <I.RotateCcw size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleArchive}
                disabled={archiving}
                title="Archive card"
                aria-label="Archive card"
                className="p-1.5 rounded-md text-ink-500 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-60"
              >
                <I.Archive size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={handleDeleteCard}
              disabled={deleting}
              title="Delete card"
              aria-label="Delete card"
              className="p-1.5 rounded-md text-ink-500 hover:text-rose-500 hover:bg-rose-50 disabled:opacity-60"
            >
              <I.Trash size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-ink-100 text-ink-500 md:hidden"
              aria-label="Close"
            >
              <I.X size={18} />
            </button>
          </div>
        </div>

        {detail.archivedAt && (
          <div className="mx-5 sm:mx-7 mb-3 flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300">
            <span className="inline-flex items-center gap-1.5">
              <I.Archive size={14} /> This card is archived.
            </span>
            <button
              type="button"
              onClick={handleRestore}
              disabled={archiving}
              className="font-semibold text-indigo-600 hover:underline disabled:opacity-60"
            >
              Restore
            </button>
          </div>
        )}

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
              className="w-full text-[14px] text-ink-700 leading-relaxed bg-ink-50 focus:bg-surface border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg px-3 py-2 outline-none resize-y transition"
            />
          </section>

          {/* Checklists */}
          <ChecklistsSection
            checklists={detail.checklists}
            cardId={detail.id}
            onChanged={refetch}
            progress={checklistProgress}
          />

          {/* Comments */}
          <section className="mt-7">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-3">
              Comments
            </h3>
            <CommentsSection
              comments={detail.comments}
              members={detail.members}
              cardId={detail.id}
              onChanged={refetch}
            />
          </section>

          {/* Activity */}
          <section className="mt-7">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-3">
              Activity
            </h3>
            <ActivityFeed activities={detail.activities} />
          </section>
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
                className="flex-1 bg-surface border border-ink-200 hover:border-ink-300 rounded-md px-2 py-1.5 text-[12.5px]"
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
              className="w-full bg-surface border border-ink-200 hover:border-ink-300 rounded-md px-2 py-1.5 font-medium"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </DetailRow>

          <DetailRow label="Labels">
            <LabelsEditor
              labels={detail.labels}
              availableLabels={detail.availableLabels}
              workspaceId={detail.workspaceId}
              onChange={(ids) =>
                patchCard({ labelIds: ids }, (d) => ({
                  ...d,
                  labels: d.availableLabels.filter((l) => ids.includes(l.id)),
                }))
              }
              onWorkspaceLabelsChanged={refetch}
            />
          </DetailRow>

          <DetailRow label="Recurring">
            <div className="bg-surface border border-ink-200 rounded-md p-2.5">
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

          <DetailRow label="Attachments">
            <AttachmentsEditor
              attachments={detail.attachments}
              cardId={detail.id}
              onChanged={refetch}
            />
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
              className="w-full bg-surface border border-ink-200 hover:border-ink-300 rounded-md px-2 py-1.5 font-medium"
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-sm anim-fade"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="anim-modal bg-surface rounded-2xl shadow-modal w-full max-w-[1080px] max-h-[92dvh] flex flex-col md:flex-row overflow-y-auto"
      >
        {children}
      </div>
    </div>
  );
}

// Structured placeholder shown while the card detail loads — mirrors the
// two-panel layout so the modal doesn't visibly reflow when data arrives.
function CardModalSkeleton() {
  return (
    <>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="px-5 sm:px-7 pt-6 pb-3">
          <Skeleton className="h-3 w-48" />
        </div>
        <div className="px-5 sm:px-7 space-y-4 pb-6">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
          <Skeleton className="h-3.5 w-2/3" />
          <div className="pt-4 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
        </div>
      </div>
      <div className="md:w-[300px] md:border-l border-ink-200 bg-ink-50 px-5 sm:px-6 py-6 space-y-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </>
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
            className="flex items-center gap-1.5 bg-surface border border-ink-200 rounded-md px-1.5 py-1 hover:border-rose-300 group"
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
        <div className="absolute z-10 mt-1 bg-surface border border-ink-200 rounded-lg shadow-modal w-[220px] max-h-[200px] overflow-y-auto">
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

// ——— Labels editor ———
function LabelsEditor({
  labels,
  availableLabels,
  workspaceId,
  onChange,
  onWorkspaceLabelsChanged,
}: {
  labels: LabelView[];
  availableLabels: LabelView[];
  workspaceId: string;
  onChange: (ids: string[]) => void;
  onWorkspaceLabelsChanged: () => Promise<CardDetail | null>;
}) {
  const { confirm } = useDialogs();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(LABEL_PALETTE[0]);
  const [busy, setBusy] = useState(false);
  const attachedIds = new Set(labels.map((l) => l.id));

  function toggle(id: string) {
    const next = attachedIds.has(id)
      ? labels.filter((l) => l.id !== id).map((l) => l.id)
      : [...labels.map((l) => l.id), id];
    onChange(next);
  }

  async function createNew() {
    const name = newName.trim();
    if (!name || busy) return;
    setBusy(true);
    const res = await apiPost<{ id: string }>("/api/labels", {
      workspaceId,
      name,
      color: newColor,
    });
    setBusy(false);
    if (res.error || !res.data) {
      toast.error(res.error ?? "Failed to create label.");
      return;
    }
    setNewName("");
    const refreshed = await onWorkspaceLabelsChanged();
    // Auto-attach the new label to this card.
    if (refreshed) onChange([...labels.map((l) => l.id), res.data.id]);
  }

  async function deleteLabel(id: string) {
    const ok = await confirm({
      title: "Delete label?",
      message:
        "This label will be removed from every card across the workspace.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    const res = await apiDelete(`/api/labels/${id}`);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    await onWorkspaceLabelsChanged();
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-1.5 flex-wrap">
        {labels.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => toggle(l.id)}
            title="Click to remove"
            className="hover:opacity-70 transition"
          >
            <LabelPill label={l} />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          className="text-[10px] font-medium text-ink-500 hover:text-indigo-600 border border-dashed border-ink-300 rounded px-1.5 py-[3px]"
        >
          + Add label
        </button>
      </div>

      {pickerOpen && (
        <div className="absolute z-10 mt-1 bg-surface border border-ink-200 rounded-lg shadow-modal w-[260px] max-h-[280px] overflow-y-auto p-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 px-1 pb-1">
            Workspace labels
          </div>
          {availableLabels.length === 0 && (
            <div className="text-[11px] text-ink-400 px-1 py-2">
              No labels yet.
            </div>
          )}
          {availableLabels.map((l) => (
            <LabelPickerRow
              key={l.id}
              label={l}
              attached={attachedIds.has(l.id)}
              onToggle={() => toggle(l.id)}
              onDelete={() => void deleteLabel(l.id)}
              onChanged={onWorkspaceLabelsChanged}
            />
          ))}

          <div className="mt-2 pt-2 border-t border-ink-100">
            <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 px-1 pb-1">
              New label
            </div>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void createNew();
                }
              }}
              placeholder="Label name…"
              className="w-full text-[12px] bg-ink-50 focus:bg-surface border border-ink-200 focus:border-indigo-600 rounded px-2 py-1 outline-none"
            />
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              {LABEL_PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewColor(c)}
                  className={`w-5 h-5 rounded border-2 ${
                    newColor === c ? "border-ink-700" : "border-transparent"
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={createNew}
              disabled={!newName.trim() || busy}
              className="mt-2 w-full text-[11px] font-semibold bg-indigo-600 text-white rounded px-2 py-1 hover:bg-indigo-700 disabled:opacity-50"
            >
              {busy ? "Creating…" : "Create + attach"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPickerOpen(false)}
            className="w-full text-[11px] text-ink-500 hover:text-indigo-600 py-1 mt-1 border-t border-ink-100"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

function LabelPickerRow({
  label,
  attached,
  onToggle,
  onDelete,
  onChanged,
}: {
  label: LabelView;
  attached: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onChanged: () => Promise<CardDetail | null>;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(label.name);
  const [color, setColor] = useState(label.color);
  const [saving, setSaving] = useState(false);

  async function save() {
    const trimmed = name.trim();
    if (!trimmed || saving) return;
    if (trimmed === label.name && color === label.color) {
      setEditing(false);
      return;
    }
    setSaving(true);
    const res = await apiPatch(`/api/labels/${label.id}`, {
      name: trimmed,
      color,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setEditing(false);
    await onChanged();
  }

  if (editing) {
    return (
      <div className="px-1 py-1 rounded bg-ink-50 space-y-1.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void save();
            }
            if (e.key === "Escape") setEditing(false);
          }}
          className="w-full text-[12px] bg-surface border border-ink-200 focus:border-indigo-600 rounded px-2 py-1 outline-none"
        />
        <div className="flex items-center gap-1 flex-wrap">
          {LABEL_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-5 h-5 rounded border-2 ${
                color === c ? "border-ink-700" : "border-transparent"
              }`}
              style={{ background: c }}
            />
          ))}
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={save}
            disabled={!name.trim() || saving}
            className="flex-1 text-[11px] font-semibold bg-indigo-600 text-white rounded px-2 py-1 hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => {
              setName(label.name);
              setColor(label.color);
              setEditing(false);
            }}
            className="text-[11px] text-ink-500 hover:text-ink-700 px-2"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-center gap-2 px-1 py-1 rounded hover:bg-ink-50">
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center gap-2 flex-1 text-left"
      >
        <span
          className="w-3 h-3 rounded"
          style={{ background: label.color }}
        />
        <span className="text-[12.5px] text-ink-800 flex-1">{label.name}</span>
        {attached && <I.Check size={12} className="text-indigo-600" />}
      </button>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="opacity-0 group-hover:opacity-100 p-0.5 text-ink-400 hover:text-indigo-600"
        title="Edit label"
      >
        <I.Pencil size={11} />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-0.5 text-ink-400 hover:text-rose-500"
        title="Delete label"
      >
        <I.X size={11} />
      </button>
    </div>
  );
}

// ——— Attachments ———
function AttachmentsEditor({
  attachments,
  cardId,
  onChanged,
}: {
  attachments: AttachmentView[];
  cardId: string;
  onChanged: () => Promise<CardDetail | null>;
}) {
  const { confirm } = useDialogs();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    let lastError: string | null = null;
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.set("file", file);
      try {
        const res = await fetch(`/api/cards/${cardId}/attachments`, {
          method: "POST",
          body: form,
        });
        const json = (await res.json().catch(() => null)) as {
          error: string | null;
        } | null;
        if (!res.ok || !json || json.error) {
          lastError = json?.error ?? `Upload failed (${res.status})`;
        }
      } catch (e) {
        lastError = e instanceof Error ? e.message : "Upload failed";
      }
    }
    setUploading(false);
    if (lastError) toast.error(lastError);
    if (fileInputRef.current) fileInputRef.current.value = "";
    await onChanged();
  }

  async function remove(id: string) {
    const ok = await confirm({
      title: "Delete attachment?",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    const res = await apiDelete(`/api/attachments/${id}`);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    await onChanged();
  }

  return (
    <div className="space-y-1.5">
      {attachments.map((a) => (
        <div
          key={a.id}
          className="bg-surface border border-ink-200 rounded-md px-2.5 py-2 flex items-center gap-2"
        >
          <div className="w-8 h-8 rounded bg-ink-100 flex items-center justify-center flex-shrink-0">
            <I.Paperclip size={14} className="text-ink-500" />
          </div>
          <div className="flex-1 min-w-0">
            <a
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-800 font-medium truncate block hover:text-indigo-600"
            >
              {a.name}
            </a>
            <div className="text-[10px] text-ink-500">
              added {timeAgo(a.createdAt)}
            </div>
          </div>
          <a
            href={a.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded hover:bg-ink-100 text-ink-500"
            title="Open / Download"
          >
            <I.Download size={14} />
          </a>
          <button
            type="button"
            onClick={() => void remove(a.id)}
            className="p-1 rounded hover:bg-ink-100 text-ink-400 hover:text-rose-500"
            title="Delete"
          >
            <I.X size={13} />
          </button>
        </div>
      ))}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={(e) => void handleFiles(e.target.files)}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="text-[11px] text-ink-500 hover:text-indigo-600 inline-flex items-center gap-1 disabled:opacity-60"
      >
        <I.PlusSm /> {uploading ? "Uploading…" : "Add file"}
      </button>
    </div>
  );
}

// ——— Comments ———
function CommentsSection({
  comments,
  members,
  cardId,
  onChanged,
}: {
  comments: CommentView[];
  members: { id: string; name: string; color: string }[];
  cardId: string;
  onChanged: () => Promise<CardDetail | null>;
}) {
  const { confirm } = useDialogs();
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function handleDraftChange(value: string) {
    setDraft(value);
    const sel = textareaRef.current?.selectionStart ?? value.length;
    const upToCursor = value.slice(0, sel);
    const m = /@([A-Za-z][A-Za-z0-9 _.-]{0,40})$/.exec(upToCursor);
    setMentionQuery(m ? m[1].toLowerCase() : null);
  }

  const mentionMatches = useMemo(() => {
    if (mentionQuery === null) return [];
    return members
      .filter((m) => m.name.toLowerCase().startsWith(mentionQuery))
      .slice(0, 5);
  }, [mentionQuery, members]);

  function insertMention(name: string) {
    const ta = textareaRef.current;
    if (!ta) return;
    const sel = ta.selectionStart;
    const before = draft.slice(0, sel);
    const after = draft.slice(sel);
    const replaced = before.replace(/@([A-Za-z][A-Za-z0-9 _.-]{0,40})$/, `@${name} `);
    const next = replaced + after;
    setDraft(next);
    setMentionQuery(null);
    requestAnimationFrame(() => {
      ta.focus();
      const pos = replaced.length;
      ta.setSelectionRange(pos, pos);
    });
  }

  async function submit() {
    const content = draft.trim();
    if (!content || posting) return;
    setPosting(true);
    const res = await apiPost("/api/comments", { cardId, content });
    setPosting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setDraft("");
    await onChanged();
  }

  async function removeComment(id: string) {
    const ok = await confirm({
      title: "Delete comment?",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    const res = await apiDelete(`/api/comments/${id}`);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    await onChanged();
  }

  return (
    <div>
      <ul className="space-y-4">
        {comments.length === 0 && (
          <li className="text-[12px] text-ink-400 italic">No comments yet.</li>
        )}
        {comments.map((c) => (
          <li key={c.id} className="flex gap-3 group">
            <Avatar member={c.user} size={28} />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <strong className="text-[13px] font-semibold">
                  {c.user.name}
                </strong>
                <span className="text-[11px] text-ink-400">
                  {timeAgo(c.createdAt)}
                </span>
                <button
                  type="button"
                  onClick={() => void removeComment(c.id)}
                  className="ml-auto opacity-0 group-hover:opacity-100 text-[11px] text-ink-400 hover:text-rose-500"
                  title="Delete (author only)"
                >
                  Delete
                </button>
              </div>
              <div className="text-[13.5px] text-ink-700 mt-0.5 whitespace-pre-wrap break-words">
                {renderCommentContent(c.content, members)}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex gap-3 items-start">
        <div className="w-7 h-7 rounded-full bg-ink-200 flex-shrink-0" />
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => handleDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                (e.metaKey || e.ctrlKey) &&
                draft.trim()
              ) {
                e.preventDefault();
                void submit();
              }
              if (e.key === "Escape") setMentionQuery(null);
            }}
            rows={2}
            placeholder="Add a comment… (use @ to mention)"
            className="w-full text-[13.5px] bg-ink-50 focus:bg-surface border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg px-3 py-2 outline-none resize-none transition"
          />
          <button
            type="button"
            onClick={submit}
            disabled={!draft.trim() || posting}
            className={`absolute right-2 bottom-2 inline-flex items-center gap-1.5 text-[12px] font-semibold rounded-md px-2.5 py-1.5 ${
              draft.trim() && !posting
                ? "bg-indigo-600 text-white hover:bg-indigo-700"
                : "bg-ink-100 text-ink-400"
            }`}
          >
            <I.Send size={12} /> {posting ? "Sending…" : "Send"}
          </button>

          {mentionMatches.length > 0 && (
            <div className="absolute left-0 right-0 bottom-full mb-1 bg-surface border border-ink-200 rounded-lg shadow-modal z-10 max-h-[180px] overflow-y-auto">
              {mentionMatches.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => insertMention(m.name)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-[12.5px] hover:bg-ink-50"
                >
                  <Avatar member={m} size={20} />
                  <span className="text-ink-800 font-medium">{m.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="text-[10.5px] text-ink-400 mt-1.5 ml-10">
        Tip: ⌘/Ctrl+Enter to send
      </div>
    </div>
  );
}

// Render comment text with @Name mentions highlighted as indigo chips.
function renderCommentContent(
  text: string,
  members: { id: string; name: string }[],
): ReactNode[] {
  if (members.length === 0) return [text];
  const sorted = [...members].sort((a, b) => b.name.length - a.name.length);
  const parts: ReactNode[] = [];
  let i = 0;
  let keyCounter = 0;
  while (i < text.length) {
    const at = text.indexOf("@", i);
    if (at === -1) {
      parts.push(text.slice(i));
      break;
    }
    if (at > i) parts.push(text.slice(i, at));
    const tail = text.slice(at + 1);
    const match = sorted.find((m) =>
      tail.toLowerCase().startsWith(m.name.toLowerCase()),
    );
    if (match) {
      parts.push(
        <span
          key={`m${keyCounter++}`}
          className="text-indigo-600 font-semibold bg-indigo-50 rounded px-1"
        >
          @{match.name}
        </span>,
      );
      i = at + 1 + match.name.length;
    } else {
      parts.push("@");
      i = at + 1;
    }
  }
  return parts;
}

// ——— Activity feed ———
function ActivityFeed({ activities }: { activities: ActivityView[] }) {
  if (activities.length === 0) {
    return (
      <div className="text-[12px] text-ink-400 italic">No activity yet.</div>
    );
  }
  return (
    <ul className="space-y-2.5">
      {activities.map((a) => (
        <li key={a.id} className="flex gap-3 text-[13px]">
          <Avatar member={a.user} size={22} />
          <div className="text-ink-700">
            <strong className="font-semibold">{a.user.name}</strong>{" "}
            <span>{a.action}</span>
            <span className="text-ink-400 ml-2 text-[11px]">
              {timeAgo(a.createdAt)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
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
      toast.error(res.error);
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
          className="flex-1 text-[12.5px] bg-ink-50 focus:bg-surface border border-ink-200 focus:border-indigo-600 rounded-md px-2.5 py-1.5 outline-none"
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
  const { confirm } = useDialogs();
  const [newItemText, setNewItemText] = useState("");

  async function toggleItem(item: ChecklistItemView) {
    const res = await apiPatch(`/api/checklist-items/${item.id}`, {
      isCompleted: !item.isCompleted,
    });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    await onChanged();
  }

  async function removeItem(item: ChecklistItemView) {
    const res = await apiDelete(`/api/checklist-items/${item.id}`);
    if (res.error) {
      toast.error(res.error);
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
      toast.error(res.error);
      return;
    }
    setNewItemText("");
    await onChanged();
  }

  async function removeChecklist() {
    const ok = await confirm({
      title: "Delete checklist?",
      message: `"${checklist.title}" and all its items will be deleted.`,
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    const res = await apiDelete(`/api/checklists/${checklist.id}`);
    if (res.error) {
      toast.error(res.error);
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
