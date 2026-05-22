"use client";

import { useState } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { ALL_CARDS, PRIO } from "@/lib/mock-data";
import type { Priority } from "@/types";

interface CalEvent {
  id: string;
  title: string;
  priority: Priority;
  overdue: boolean;
  done?: boolean;
  recurring?: boolean;
}

// May 2025 — starts Thursday (index 4 with Sunday = 0).
const MONTH_START_DAY = 4;
const DAYS_IN_MONTH = 31;
const TODAY = 21;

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

const EVENTS: Record<number, CalEvent[]> = {
  8: [{ id: "c1", title: "Send weekly report", priority: "HIGH", overdue: false }],
  14: [
    { id: "old", title: "Brand v2 review", priority: "MEDIUM", overdue: true },
  ],
  18: [
    {
      id: "d1",
      title: "Update onboarding deck",
      priority: "MEDIUM",
      overdue: false,
      done: true,
    },
  ],
  21: [
    {
      id: "c2",
      title: "Design homepage mockup",
      priority: "URGENT",
      overdue: false,
    },
    {
      id: "c5",
      title: "Review proposal draft",
      priority: "HIGH",
      overdue: true,
    },
  ],
  22: [
    {
      id: "c6",
      title: "Social media content plan",
      priority: "MEDIUM",
      overdue: false,
    },
  ],
  23: [
    {
      id: "c1b",
      title: "Send weekly report",
      priority: "HIGH",
      overdue: false,
      recurring: true,
    },
  ],
  26: [
    {
      id: "c4",
      title: "Team sync meeting prep",
      priority: "LOW",
      overdue: false,
      recurring: true,
    },
  ],
  27: [
    {
      id: "c3",
      title: "SEO audit for client site",
      priority: "MEDIUM",
      overdue: false,
    },
  ],
  30: [
    {
      id: "c1c",
      title: "Send weekly report",
      priority: "HIGH",
      overdue: false,
      recurring: true,
    },
  ],
};

type Cell =
  | { kind: "in"; day: number }
  | { kind: "before" | "after"; day: number };

export default function CalendarPage() {
  const [selected, setSelected] = useState(21);

  const cells: Cell[] = [];
  for (let i = 0; i < MONTH_START_DAY; i++) {
    cells.push({ kind: "before", day: 30 + i - MONTH_START_DAY + 1 });
  }
  for (let d = 1; d <= DAYS_IN_MONTH; d++) {
    cells.push({ kind: "in", day: d });
  }
  let extra = 0;
  while (cells.length < 42) {
    extra += 1;
    cells.push({ kind: "after", day: extra });
  }

  const selectedEvents = EVENTS[selected] || [];
  const selectedWeekday =
    FULL_DAY_NAMES[(MONTH_START_DAY + selected - 1) % 7];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Header */}
      <div className="px-5 sm:px-8 pt-6 pb-4 border-b border-ink-200 bg-white flex items-center justify-between gap-4 flex-wrap flex-shrink-0">
        <div className="flex items-center gap-3">
          <button className="p-1.5 rounded-md hover:bg-ink-100 text-ink-600">
            <I.ChevL size={16} />
          </button>
          <h1 className="text-[20px] sm:text-[22px] font-bold tracking-tight">
            May 2025
          </h1>
          <button className="p-1.5 rounded-md hover:bg-ink-100 text-ink-600">
            <I.ChevR size={16} />
          </button>
          <button className="ml-2 text-[12px] font-medium text-ink-600 hover:bg-ink-100 rounded-md px-2 py-1">
            Today
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-ink-100 rounded-md p-0.5">
            <button className="text-[12px] font-semibold text-ink-600 px-2.5 py-1 rounded">
              Week
            </button>
            <button className="text-[12px] font-semibold text-ink-900 bg-white shadow-card px-2.5 py-1 rounded">
              Month
            </button>
          </div>
          <button className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-700 bg-white border border-ink-200 hover:bg-ink-50 rounded-md px-2.5 py-1.5">
            <I.Filter size={12} /> Filter
          </button>
          <button className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-[12px] rounded-md px-2.5 py-1.5">
            <I.Plus size={14} /> New Card
          </button>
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
              const isToday = inMonth && cell.day === TODAY;
              const isSel = inMonth && cell.day === selected;
              const evts = inMonth ? EVENTS[cell.day] || [] : [];
              const hasOverdue = evts.some((e) => e.overdue);
              return (
                <button
                  key={i}
                  onClick={() => inMonth && setSelected(cell.day)}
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
                    {evts.slice(0, 2).map((e, idx) => (
                      <div
                        key={idx}
                        style={{
                          background: PRIO[e.priority].bg,
                          color: PRIO[e.priority].fg,
                        }}
                        className={`text-[10.5px] font-semibold rounded px-1.5 py-[3px] truncate flex items-center gap-1 ${
                          e.done ? "opacity-60 line-through" : ""
                        }`}
                      >
                        <span
                          className="w-1 h-1 rounded-full flex-shrink-0"
                          style={{ background: PRIO[e.priority].dot }}
                        />
                        {e.recurring && (
                          <I.Repeat size={9} className="flex-shrink-0" />
                        )}
                        <span className="truncate">{e.title}</span>
                      </div>
                    ))}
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
              May {selected}
            </div>
            <div className="text-[12px] text-ink-500 mt-1">
              {selectedEvents.length} card
              {selectedEvents.length !== 1 ? "s" : ""} due
            </div>
          </div>
          <div className="flex-1 md:overflow-y-auto p-4 space-y-2 min-h-0">
            {selectedEvents.length === 0 && (
              <div className="text-center text-[12px] text-ink-400 py-10">
                Nothing scheduled.
              </div>
            )}
            {selectedEvents.map((e, i) => {
              const card = ALL_CARDS.find((c) => c.id === e.id);
              return (
                <div
                  key={i}
                  className="kcard bg-white border border-ink-200 rounded-lg p-3 cursor-pointer shadow-card"
                >
                  <div className="text-[13px] font-semibold text-ink-900 leading-snug">
                    {e.title}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <PriorityBadge priority={e.priority} />
                    {card && card.assignees[0] ? (
                      <Avatar member={card.assignees[0]} size={22} />
                    ) : (
                      <div className="w-[22px] h-[22px] rounded-full border border-dashed border-ink-300" />
                    )}
                  </div>
                  {e.overdue && (
                    <div className="text-[10.5px] text-rose-500 font-medium mt-2 inline-flex items-center gap-1">
                      <I.AlertTri size={11} /> Overdue
                    </div>
                  )}
                </div>
              );
            })}
            <button className="w-full text-[12px] text-ink-500 hover:text-indigo-600 border border-dashed border-ink-300 hover:border-indigo-300 rounded-lg py-2.5 mt-2 flex items-center justify-center gap-1.5 transition">
              <I.PlusSm /> New Card for May {selected}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
