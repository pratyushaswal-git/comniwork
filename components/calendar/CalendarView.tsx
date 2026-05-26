"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { I } from "@/components/icons";
import { CardModal } from "@/components/kanban/CardModal";
import { Avatar } from "@/components/ui/Avatar";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { apiPost } from "@/lib/api-client";
import type {
  CalendarCardRow,
  QuickAddTarget,
} from "@/lib/data/cards";
import { PRIO } from "@/lib/mock-data";

interface CalendarViewProps {
  cards: CalendarCardRow[];
  quickAdd: QuickAddTarget | null;
  workspaceName: string;
  workspaceColor: string;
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

export function CalendarView({
  cards,
  quickAdd,
  workspaceName: _workspaceName,
  workspaceColor: _workspaceColor,
}: CalendarViewProps) {
  const router = useRouter();
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState<string>(
    dateKey(today.getFullYear(), today.getMonth(), today.getDate()),
  );
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [creatingFor, setCreatingFor] = useState<string | null>(null);

  // Bucket cards by local date key.
  const byDate = useMemo(() => {
    const map = new Map<string, CalendarCardRow[]>();
    for (const c of cards) {
      const d = new Date(c.dueDate);
      const key = dateKey(d.getFullYear(), d.getMonth(), d.getDate());
      const arr = map.get(key);
      if (arr) arr.push(c);
      else map.set(key, [c]);
    }
    return map;
  }, [cards]);

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const startDow = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

  type Cell =
    | { kind: "in"; year: number; month: number; day: number }
    | { kind: "out"; year: number; month: number; day: number };
  const cells: Cell[] = [];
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

  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  function goPrevMonth() {
    if (viewMonth === 0) {
      setViewYear(viewYear - 1);
      setViewMonth(11);
    } else {
      setViewMonth(viewMonth - 1);
    }
  }
  function goNextMonth() {
    if (viewMonth === 11) {
      setViewYear(viewYear + 1);
      setViewMonth(0);
    } else {
      setViewMonth(viewMonth + 1);
    }
  }
  function goToday() {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedKey(
      dateKey(today.getFullYear(), today.getMonth(), today.getDate()),
    );
  }

  const [selY, selM, selD] = selectedKey.split("-").map(Number);
  const selectedDate = new Date(selY, selM - 1, selD);
  const selectedEvents = byDate.get(selectedKey) ?? [];
  const selectedWeekday = FULL_DAY_NAMES[selectedDate.getDay()];

  async function handleQuickAdd() {
    if (!quickAdd) {
      window.alert(
        "Create a board first — quick task creation needs at least one board with columns.",
      );
      return;
    }
    const title = window.prompt(
      `New task for ${MONTH_NAMES[selectedDate.getMonth()]} ${selectedDate.getDate()}`,
    )?.trim();
    if (!title) return;
    setCreatingFor(selectedKey);
    // Use noon local time so a timezone shift either way still lands on the
    // intended calendar day.
    const due = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      12,
      0,
      0,
    );
    const res = await apiPost("/api/cards", {
      columnId: quickAdd.columnId,
      title,
      dueDate: due.toISOString(),
    });
    setCreatingFor(null);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Header */}
      <div className="px-5 sm:px-8 pt-6 pb-4 border-b border-ink-200 bg-white flex items-center justify-between gap-4 flex-wrap flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={goPrevMonth}
            className="p-1.5 rounded-md hover:bg-ink-100 text-ink-600"
            aria-label="Previous month"
          >
            <I.ChevL size={16} />
          </button>
          <h1 className="text-[20px] sm:text-[22px] font-bold tracking-tight">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h1>
          <button
            type="button"
            onClick={goNextMonth}
            className="p-1.5 rounded-md hover:bg-ink-100 text-ink-600"
            aria-label="Next month"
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
        <div className="flex items-center gap-2">
          <span className="text-[12px] text-ink-500">
            {cards.length} card{cards.length === 1 ? "" : "s"} with due dates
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
          <div className="grid grid-cols-7 grid-rows-6 gap-1 h-[440px] md:h-auto md:flex-1 md:min-h-0">
            {cells.map((cell, i) => {
              const inMonth = cell.kind === "in";
              const cellDate = new Date(cell.year, cell.month, cell.day);
              const key = dateKey(cell.year, cell.month, cell.day);
              const isToday = isSameYMD(cellDate, today);
              const isSel = key === selectedKey;
              const evts = byDate.get(key) ?? [];
              const hasOverdue = evts.some(
                (e) => !e.done && cellDate.getTime() < todayStart.getTime(),
              );
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  className={`relative text-left rounded-lg p-1.5 transition flex flex-col gap-1 overflow-hidden border ${
                    !inMonth
                      ? "bg-ink-100/40 text-ink-300 border-transparent"
                      : "bg-white border-ink-200 hover:border-indigo-600/40"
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
                    {evts.slice(0, 2).map((e) => {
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
                    {evts.length > 2 && (
                      <div className="text-[10px] text-ink-500 font-medium px-1">
                        +{evts.length - 2} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Side panel */}
        <aside className="w-full md:w-[300px] flex-shrink-0 bg-white border-t md:border-t-0 md:border-l border-ink-200 flex flex-col md:min-h-0">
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
                  className="w-full text-left kcard bg-white border border-ink-200 rounded-lg p-3 cursor-pointer shadow-card hover:border-indigo-600/40 transition"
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
              disabled={creatingFor === selectedKey || !quickAdd}
              className="w-full text-[12px] text-ink-500 hover:text-indigo-600 border border-dashed border-ink-300 hover:border-indigo-300 rounded-lg py-2.5 mt-2 flex items-center justify-center gap-1.5 transition disabled:opacity-60"
            >
              <I.PlusSm />{" "}
              {creatingFor === selectedKey
                ? "Creating…"
                : `New Card for ${MONTH_NAMES[selectedDate.getMonth()]} ${selectedDate.getDate()}`}
            </button>
            {quickAdd && (
              <p className="text-[10.5px] text-ink-400 text-center pt-1">
                Adds to {quickAdd.boardName} · {quickAdd.columnName}
              </p>
            )}
          </div>
        </aside>
      </div>

      {openCardId && (
        <CardModal cardId={openCardId} onClose={() => setOpenCardId(null)} />
      )}
    </div>
  );
}
