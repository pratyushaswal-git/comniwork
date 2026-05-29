"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";
import { CardModal } from "@/components/kanban/CardModal";
import { Avatar } from "@/components/ui/Avatar";
import { useDialogs } from "@/components/ui/DialogProvider";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { apiPost } from "@/lib/api-client";
import type {
  CalendarBoardTarget,
  CalendarCardRow,
} from "@/lib/data/cards";
import { PRIO } from "@/lib/mock-data";
import type { Priority } from "@/types";

interface CalendarViewProps {
  cards: CalendarCardRow[];
  // Every board in the workspace with its quick-add target column.
  // The user picks a board to scope the calendar; quick-add then
  // routes to that board's column.
  boardTargets: CalendarBoardTarget[];
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FULL_DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function dateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isSameYMD(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfWeek(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - x.getDay()); // Sunday
  return x;
}

export function CalendarView({ cards, boardTargets }: CalendarViewProps) {
  // Board scope: null = "All boards" (read-only across the workspace).
  // Quick-add is disabled in All-boards mode because we don't know
  // which board the new card belongs to.
  const [boardScope, setBoardScope] = useState<string | null>(
    boardTargets[0]?.boardId ?? null,
  );
  const activeBoardTarget = useMemo(
    () => boardTargets.find((b) => b.boardId === boardScope) ?? null,
    [boardScope, boardTargets],
  );
  const router = useRouter();
  const { prompt } = useDialogs();
  const today = useMemo(() => new Date(), []);
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [weekAnchor, setWeekAnchor] = useState<Date>(startOfWeek(today));
  const [selectedKey, setSelectedKey] = useState<string>(
    dateKey(today.getFullYear(), today.getMonth(), today.getDate()),
  );
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [creatingFor, setCreatingFor] = useState<string | null>(null);

  // ——— Filters ———
  const [assigneeFilter, setAssigneeFilter] = useState<Set<string>>(new Set());
  const [priorityFilter, setPriorityFilter] = useState<Set<Priority>>(
    new Set(),
  );
  const [labelFilter, setLabelFilter] = useState<Set<string>>(new Set());
  const [openMenu, setOpenMenu] = useState<
    "assignee" | "priority" | "label" | null
  >(null);

  // Distinct assignees and labels in the dataset — keyed lookups by id.
  const allAssignees = useMemo(() => {
    const map = new Map<string, CalendarCardRow["assignees"][number]>();
    for (const c of cards)
      for (const a of c.assignees) if (!map.has(a.id)) map.set(a.id, a);
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [cards]);
  const allLabels = useMemo(() => {
    const map = new Map<string, CalendarCardRow["labels"][number]>();
    for (const c of cards)
      for (const l of c.labels) if (!map.has(l.id)) map.set(l.id, l);
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [cards]);

  // Apply board scope + filters once → bucket by date key.
  const filteredCards = useMemo(() => {
    return cards.filter((c) => {
      if (boardScope && c.boardId !== boardScope) return false;
      if (assigneeFilter.size > 0) {
        const hit = c.assignees.some((a) => assigneeFilter.has(a.id));
        if (!hit) return false;
      }
      if (priorityFilter.size > 0 && !priorityFilter.has(c.priority))
        return false;
      if (labelFilter.size > 0) {
        const hit = c.labels.some((l) => labelFilter.has(l.id));
        if (!hit) return false;
      }
      return true;
    });
  }, [cards, boardScope, assigneeFilter, priorityFilter, labelFilter]);

  const byDate = useMemo(() => {
    const map = new Map<string, CalendarCardRow[]>();
    for (const c of filteredCards) {
      const d = new Date(c.dueDate);
      const key = dateKey(d.getFullYear(), d.getMonth(), d.getDate());
      const arr = map.get(key);
      if (arr) arr.push(c);
      else map.set(key, [c]);
    }
    return map;
  }, [filteredCards]);

  // Close the open filter menu on outside click / Esc.
  const menuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!openMenu) return;
    function onPointer(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setOpenMenu(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  // ——— Cell list per view mode ———
  type Cell =
    | { kind: "in"; year: number; month: number; day: number }
    | { kind: "out"; year: number; month: number; day: number };

  const monthCells: Cell[] = useMemo(() => {
    const cells: Cell[] = [];
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startDow = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = 0; i < startDow; i++) {
      const d = prevMonthDays - startDow + 1 + i;
      const m = viewMonth - 1;
      const y = m < 0 ? viewYear - 1 : viewYear;
      cells.push({ kind: "out", year: y, month: (m + 12) % 12, day: d });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ kind: "in", year: viewYear, month: viewMonth, day: d });
    }
    let extra = 1;
    while (cells.length < 42) {
      const m = viewMonth + 1;
      const y = m > 11 ? viewYear + 1 : viewYear;
      cells.push({ kind: "out", year: y, month: m % 12, day: extra++ });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const weekCells: Cell[] = useMemo(() => {
    const cells: Cell[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekAnchor);
      d.setDate(d.getDate() + i);
      cells.push({
        kind: "in",
        year: d.getFullYear(),
        month: d.getMonth(),
        day: d.getDate(),
      });
    }
    return cells;
  }, [weekAnchor]);

  const cells = viewMode === "month" ? monthCells : weekCells;

  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  function goPrev() {
    if (viewMode === "month") {
      if (viewMonth === 0) {
        setViewYear(viewYear - 1);
        setViewMonth(11);
      } else {
        setViewMonth(viewMonth - 1);
      }
    } else {
      const next = new Date(weekAnchor);
      next.setDate(next.getDate() - 7);
      setWeekAnchor(next);
    }
  }
  function goNext() {
    if (viewMode === "month") {
      if (viewMonth === 11) {
        setViewYear(viewYear + 1);
        setViewMonth(0);
      } else {
        setViewMonth(viewMonth + 1);
      }
    } else {
      const next = new Date(weekAnchor);
      next.setDate(next.getDate() + 7);
      setWeekAnchor(next);
    }
  }
  function goToday() {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setWeekAnchor(startOfWeek(today));
    setSelectedKey(
      dateKey(today.getFullYear(), today.getMonth(), today.getDate()),
    );
  }

  function toggleSet<T>(
    s: Set<T>,
    setter: (next: Set<T>) => void,
    value: T,
  ) {
    const next = new Set(s);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  }

  function clearAllFilters() {
    setAssigneeFilter(new Set());
    setPriorityFilter(new Set());
    setLabelFilter(new Set());
  }

  const activeFilterCount =
    assigneeFilter.size + priorityFilter.size + labelFilter.size;

  const [selY, selM, selD] = selectedKey.split("-").map(Number);
  const selectedDate = new Date(selY, selM - 1, selD);
  const selectedEvents = byDate.get(selectedKey) ?? [];
  const selectedWeekday = FULL_DAY_NAMES[selectedDate.getDay()];

  const headerLabel = useMemo(() => {
    if (viewMode === "month")
      return `${MONTH_NAMES[viewMonth]} ${viewYear}`;
    const end = new Date(weekAnchor);
    end.setDate(end.getDate() + 6);
    if (weekAnchor.getMonth() === end.getMonth()) {
      return `${MONTH_NAMES[weekAnchor.getMonth()]} ${weekAnchor.getDate()}–${end.getDate()}, ${weekAnchor.getFullYear()}`;
    }
    return `${MONTH_NAMES[weekAnchor.getMonth()]} ${weekAnchor.getDate()} – ${MONTH_NAMES[end.getMonth()]} ${end.getDate()}, ${end.getFullYear()}`;
  }, [viewMode, viewYear, viewMonth, weekAnchor]);

  async function handleQuickAdd() {
    if (!activeBoardTarget) {
      toast.warning(
        'Pick a board from the picker above to add a card. ("All boards" view is read-only.)',
      );
      return;
    }
    if (!activeBoardTarget.columnId) {
      toast.warning(
        `Board "${activeBoardTarget.boardName}" has no columns yet. Open the board and add a column first.`,
      );
      return;
    }
    const title = (
      await prompt({
        title: "New task",
        message: `On "${activeBoardTarget.boardName}" for ${MONTH_NAMES[selectedDate.getMonth()]} ${selectedDate.getDate()}`,
        label: "Card title",
        placeholder: "What needs doing?",
        confirmLabel: "Add",
      })
    )?.trim();
    if (!title) return;
    setCreatingFor(selectedKey);
    const due = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      12,
      0,
      0,
    );
    const res = await apiPost("/api/cards", {
      columnId: activeBoardTarget.columnId,
      title,
      dueDate: due.toISOString(),
    });
    setCreatingFor(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Header */}
      <div className="px-5 sm:px-8 pt-6 pb-4 border-b border-ink-200 bg-surface flex items-center justify-between gap-4 flex-wrap flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            className="p-1.5 rounded-md hover:bg-ink-100 text-ink-600"
            aria-label="Previous"
          >
            <I.ChevL size={16} />
          </button>
          <h1 className="text-[18px] sm:text-[22px] font-bold tracking-tight whitespace-nowrap">
            {headerLabel}
          </h1>
          <button
            type="button"
            onClick={goNext}
            className="p-1.5 rounded-md hover:bg-ink-100 text-ink-600"
            aria-label="Next"
          >
            <I.ChevR size={16} />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="ml-2 text-[12px] font-medium text-ink-600 hover:bg-ink-100 rounded-md px-2 py-1"
          >
            Today
          </button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Board scope picker */}
          {boardTargets.length > 0 && (
            <label className="inline-flex items-center gap-1.5 text-[12px] text-ink-600">
              <I.Board size={13} className="text-ink-400" />
              <select
                value={boardScope ?? ""}
                onChange={(e) =>
                  setBoardScope(e.target.value === "" ? null : e.target.value)
                }
                className="bg-surface border border-ink-200 hover:border-ink-300 rounded-md px-2 py-1 text-[12px] font-medium text-ink-700 focus:outline-none focus:ring-2 focus:ring-indigo-600/30"
              >
                <option value="">All boards</option>
                {boardTargets.map((b) => (
                  <option key={b.boardId} value={b.boardId}>
                    {b.boardName}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* View mode toggle */}
          <div className="flex bg-ink-100 rounded-md p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`text-[12px] font-semibold px-2.5 py-1 rounded transition ${
                viewMode === "week"
                  ? "text-ink-900 bg-surface shadow-card"
                  : "text-ink-600"
              }`}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={`text-[12px] font-semibold px-2.5 py-1 rounded transition ${
                viewMode === "month"
                  ? "text-ink-900 bg-surface shadow-card"
                  : "text-ink-600"
              }`}
            >
              Month
            </button>
          </div>

          {/* Filter dropdowns */}
          <div ref={menuRef} className="flex items-center gap-1 relative">
            <FilterChip
              label="Assignee"
              count={assigneeFilter.size}
              open={openMenu === "assignee"}
              onToggle={() =>
                setOpenMenu(openMenu === "assignee" ? null : "assignee")
              }
            >
              {allAssignees.length === 0 && (
                <div className="text-[12px] text-ink-400 px-3 py-2">
                  No assignees on dated cards.
                </div>
              )}
              {allAssignees.map((a) => (
                <FilterRow
                  key={a.id}
                  active={assigneeFilter.has(a.id)}
                  onClick={() =>
                    toggleSet(assigneeFilter, setAssigneeFilter, a.id)
                  }
                >
                  <Avatar member={a} size={18} />
                  <span className="truncate">{a.name}</span>
                </FilterRow>
              ))}
            </FilterChip>

            <FilterChip
              label="Priority"
              count={priorityFilter.size}
              open={openMenu === "priority"}
              onToggle={() =>
                setOpenMenu(openMenu === "priority" ? null : "priority")
              }
            >
              {PRIORITIES.map((p) => (
                <FilterRow
                  key={p}
                  active={priorityFilter.has(p)}
                  onClick={() => toggleSet(priorityFilter, setPriorityFilter, p)}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: PRIO[p].dot }}
                  />
                  <span>{p}</span>
                </FilterRow>
              ))}
            </FilterChip>

            <FilterChip
              label="Label"
              count={labelFilter.size}
              open={openMenu === "label"}
              onToggle={() =>
                setOpenMenu(openMenu === "label" ? null : "label")
              }
            >
              {allLabels.length === 0 && (
                <div className="text-[12px] text-ink-400 px-3 py-2">
                  No labels on dated cards.
                </div>
              )}
              {allLabels.map((l) => (
                <FilterRow
                  key={l.id}
                  active={labelFilter.has(l.id)}
                  onClick={() => toggleSet(labelFilter, setLabelFilter, l.id)}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: l.color }}
                  />
                  <span className="truncate">{l.name}</span>
                </FilterRow>
              ))}
            </FilterChip>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[12px] text-ink-500 hover:text-ink-800 underline-offset-2 hover:underline"
            >
              Clear ({activeFilterCount})
            </button>
          )}

          <span className="text-[12px] text-ink-500 hidden sm:inline">
            {filteredCards.length} / {cards.length} card
            {cards.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-y-auto md:overflow-hidden">
        {/* Calendar grid */}
        <div className="flex flex-col bg-ink-50 p-3 sm:p-5 md:flex-1 md:min-w-0">
          <div className="grid grid-cols-7 gap-1 mb-1">
            {DAY_NAMES.map((d) => (
              <div
                key={d}
                className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-ink-500 text-center py-1"
              >
                {d}
              </div>
            ))}
          </div>
          <div
            className={`grid grid-cols-7 gap-1 ${
              viewMode === "month"
                ? "grid-rows-6 h-[440px] md:h-auto md:flex-1 md:min-h-0"
                : "grid-rows-1 h-[520px] md:h-auto md:flex-1 md:min-h-0"
            }`}
          >
            {cells.map((cell, i) => {
              const inMonth = cell.kind === "in";
              const cellDate = new Date(cell.year, cell.month, cell.day);
              const key = dateKey(cell.year, cell.month, cell.day);
              const isToday = isSameYMD(cellDate, today);
              const isSel = key === selectedKey;
              const evts = byDate.get(key) ?? [];
              const hasOverdue = evts.some(
                (e) =>
                  !e.done && cellDate.getTime() < todayStart.getTime(),
              );
              const eventLimit = viewMode === "week" ? 6 : 2;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  className={`relative text-left rounded-lg p-1.5 transition flex flex-col gap-1 overflow-hidden border ${
                    !inMonth
                      ? "bg-ink-100/40 text-ink-300 border-transparent"
                      : "bg-surface border-ink-200 hover:border-indigo-600/40"
                  } ${
                    isSel ? "ring-2 ring-indigo-600/40 border-indigo-600/40" : ""
                  } ${hasOverdue && !isToday ? "bg-rose-500/[.04]" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[12px] font-semibold inline-flex items-center justify-center w-6 h-6 rounded-full ${
                        isToday
                          ? "bg-indigo-600 text-white"
                          : inMonth
                            ? "text-ink-700"
                            : "text-ink-300"
                      }`}
                    >
                      {cell.day}
                    </span>
                    {evts.length > 0 && !isToday && (
                      <span className="text-[10px] text-ink-400 font-medium">
                        {evts.length}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 flex-1 min-h-0">
                    {evts.slice(0, eventLimit).map((e) => {
                      const isOverdue =
                        !e.done && cellDate.getTime() < todayStart.getTime();
                      return (
                        <div
                          key={e.id}
                          style={{
                            background: PRIO[e.priority].bg,
                            color: PRIO[e.priority].fg,
                          }}
                          className={`text-[10.5px] font-semibold rounded px-1.5 py-[3px] truncate flex items-center gap-1 ${
                            e.done ? "opacity-60 line-through" : ""
                          } ${isOverdue ? "ring-1 ring-rose-500/40" : ""}`}
                        >
                          <span
                            className="w-1 h-1 rounded-full flex-shrink-0"
                            style={{ background: PRIO[e.priority].dot }}
                          />
                          {e.isRecurring && (
                            <I.Repeat size={9} className="flex-shrink-0" />
                          )}
                          <span className="truncate">{e.title}</span>
                        </div>
                      );
                    })}
                    {evts.length > eventLimit && (
                      <div className="text-[10px] text-ink-500 font-medium px-1">
                        +{evts.length - eventLimit} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Side panel */}
        <aside className="w-full md:w-[300px] flex-shrink-0 bg-surface border-t md:border-t-0 md:border-l border-ink-200 flex flex-col md:min-h-0">
          <div className="p-5 border-b border-ink-100">
            <div className="text-[11px] uppercase tracking-wider text-ink-500 font-bold">
              {selectedWeekday}
            </div>
            <div className="text-[28px] font-bold tracking-tight mt-0.5">
              {MONTH_NAMES[selectedDate.getMonth()]} {selectedDate.getDate()}
            </div>
            <div className="text-[12px] text-ink-500 mt-1">
              {selectedEvents.length} card
              {selectedEvents.length !== 1 ? "s" : ""} due
              {activeFilterCount > 0 && " (filtered)"}
            </div>
          </div>
          <div className="md:flex-1 md:overflow-y-auto p-4 space-y-2 md:min-h-0">
            {selectedEvents.length === 0 && (
              <div className="text-center text-[12px] text-ink-400 py-10">
                Nothing scheduled.
              </div>
            )}
            {selectedEvents.map((e) => {
              const isOverdue =
                !e.done && selectedDate.getTime() < todayStart.getTime();
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setOpenCardId(e.id)}
                  className="w-full text-left kcard bg-surface border border-ink-200 rounded-lg p-3 cursor-pointer shadow-card hover:border-indigo-600/40 transition"
                >
                  <div className="text-[13px] font-semibold text-ink-900 leading-snug">
                    {e.title}
                  </div>
                  <div className="text-[10.5px] text-ink-500 mt-1">
                    {e.boardName} · {e.columnName}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <PriorityBadge priority={e.priority} />
                    {e.assignees[0] ? (
                      <Avatar member={e.assignees[0]} size={22} />
                    ) : (
                      <div className="w-[22px] h-[22px] rounded-full border border-dashed border-ink-300" />
                    )}
                  </div>
                  {isOverdue && (
                    <div className="text-[10.5px] text-rose-500 font-medium mt-2 inline-flex items-center gap-1">
                      <I.AlertTri size={11} /> Overdue
                    </div>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={creatingFor === selectedKey || !activeBoardTarget}
              className="w-full text-[12px] text-ink-500 hover:text-indigo-600 border border-dashed border-ink-300 hover:border-indigo-300 rounded-lg py-2.5 mt-2 flex items-center justify-center gap-1.5 transition disabled:opacity-60"
            >
              <I.PlusSm />{" "}
              {creatingFor === selectedKey
                ? "Creating…"
                : `New Card for ${MONTH_NAMES[selectedDate.getMonth()]} ${selectedDate.getDate()}`}
            </button>
            {activeBoardTarget ? (
              <p className="text-[10.5px] text-ink-400 text-center pt-1">
                Adds to {activeBoardTarget.boardName}
                {activeBoardTarget.columnName
                  ? ` · ${activeBoardTarget.columnName}`
                  : " (no column yet)"}
              </p>
            ) : boardScope === null ? (
              <p className="text-[10.5px] text-ink-400 text-center pt-1">
                Pick a board to enable quick-add.
              </p>
            ) : null}
          </div>
        </aside>
      </div>

      {openCardId && (
        <CardModal cardId={openCardId} onClose={() => setOpenCardId(null)} />
      )}
    </div>
  );
}

interface FilterChipProps {
  label: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function FilterChip({ label, count, open, onToggle, children }: FilterChipProps) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        className={`inline-flex items-center gap-1.5 text-[12px] font-medium border rounded-md px-2.5 py-1.5 transition ${
          count > 0 || open
            ? "text-indigo-700 bg-indigo-50 border-indigo-200"
            : "text-ink-700 bg-surface border-ink-200 hover:bg-ink-50"
        }`}
      >
        {label}
        {count > 0 && (
          <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] text-[10px] font-bold text-white bg-indigo-600 rounded-full px-1">
            {count}
          </span>
        )}
        <I.Chevron size={12} className="text-ink-400" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 w-56 max-h-[300px] overflow-y-auto bg-surface border border-ink-200 rounded-lg shadow-modal py-1.5 anim-drawer">
          {children}
        </div>
      )}
    </div>
  );
}

function FilterRow({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-3 py-1.5 text-[12.5px] text-left hover:bg-ink-50 ${
        active ? "text-indigo-700 font-semibold" : "text-ink-700"
      }`}
    >
      <span
        className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
          active ? "bg-indigo-600 border-indigo-600" : "border-ink-300"
        }`}
      >
        {active && <I.Check size={10} className="text-white" />}
      </span>
      {children}
    </button>
  );
}
