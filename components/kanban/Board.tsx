"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type SensorDescriptor,
  type SensorOptions,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { I } from "@/components/icons";
import { AvatarStack } from "@/components/ui/Avatar";
import { Workspace } from "@/components/ui/Workspace";
import { apiPost } from "@/lib/api-client";
import type { BoardColumnWithCards, BoardWithData } from "@/lib/data/boards";
import {
  columnTint,
  type CardView,
  type UserLite,
} from "@/lib/data/view-models";
import { CardModal } from "./CardModal";
import { KanbanCard, SortableKanbanCard } from "./KanbanCard";
import { KanbanColumn } from "./KanbanColumn";

// Conditionally wrap children in a DndContext only when dnd-kit should be
// active. On the server (and during the first client paint) we render a
// plain fragment to keep the markup ID-stable.
function ConditionalDndContext({
  enabled,
  sensors,
  onDragStart,
  onDragEnd,
  onDragCancel,
  children,
}: {
  enabled: boolean;
  sensors: SensorDescriptor<SensorOptions>[];
  onDragStart: (e: DragStartEvent) => void;
  onDragEnd: (e: DragEndEvent) => void;
  onDragCancel: () => void;
  children: ReactNode;
}) {
  if (!enabled) return <>{children}</>;
  return (
    <DndContext
      id="comniwork-board"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      {children}
    </DndContext>
  );
}

function ConditionalSortableContext({
  enabled,
  items,
  children,
}: {
  enabled: boolean;
  items: string[];
  children: ReactNode;
}) {
  if (!enabled) return <>{children}</>;
  return (
    <SortableContext items={items} strategy={verticalListSortingStrategy}>
      {children}
    </SortableContext>
  );
}

function ConditionalHorizontalSortableContext({
  enabled,
  items,
  children,
}: {
  enabled: boolean;
  items: string[];
  children: ReactNode;
}) {
  if (!enabled) return <>{children}</>;
  return (
    <SortableContext items={items} strategy={horizontalListSortingStrategy}>
      {children}
    </SortableContext>
  );
}

function FilterChip({
  label,
  icon,
  dot,
}: {
  label: string;
  icon?: ReactNode;
  dot?: string;
}) {
  return (
    <button className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-700 bg-white border border-ink-200 hover:border-ink-300 rounded-md px-2.5 py-1.5 transition">
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: dot }}
        />
      )}
      {icon}
      {label}
      <I.Chevron size={12} className="text-ink-400" />
    </button>
  );
}

interface BoardProps {
  board: BoardWithData;
  members: UserLite[];
}

// Locate which column a card lives in, given a flat lookup.
function findColumnByCardId(
  columns: BoardColumnWithCards[],
  cardId: string,
): BoardColumnWithCards | undefined {
  return columns.find((c) => c.cards.some((card) => card.id === cardId));
}

export function Board({ board, members }: BoardProps) {
  const router = useRouter();
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [addingCol, setAddingCol] = useState(false);
  const [addingCardColId, setAddingCardColId] = useState<string | null>(null);

  // Local mirror of board.columns for optimistic drag-and-drop. Resets
  // whenever the server pushes new data (router.refresh after a mutation).
  const [columns, setColumns] = useState<BoardColumnWithCards[]>(board.columns);
  useEffect(() => {
    setColumns(board.columns);
  }, [board]);

  // The card currently being dragged — used for the DragOverlay preview.
  const [activeCard, setActiveCard] = useState<CardView | null>(null);
  // The column currently being dragged — tracked so DragOverlay can suppress
  // the floating-card preview during a column drag.
  const [, setActiveColumnId] = useState<string | null>(null);

  // Render dnd-kit (which generates random aria-describedby IDs) only after
  // mount, so SSR's HTML and the hydrated tree don't differ.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
  );

  const cardLookup = useMemo(() => {
    const map = new Map<string, CardView>();
    for (const col of columns) for (const c of col.cards) map.set(c.id, c);
    return map;
  }, [columns]);

  async function handleAddColumn() {
    if (addingCol) return;
    const name = window.prompt("Column name")?.trim();
    if (!name) return;
    setAddingCol(true);
    const res = await apiPost("/api/columns", { boardId: board.id, name });
    setAddingCol(false);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    router.refresh();
  }

  async function handleAddCard(columnId: string) {
    if (addingCardColId) return;
    const title = window.prompt("Card title")?.trim();
    if (!title) return;
    setAddingCardColId(columnId);
    const res = await apiPost("/api/cards", { columnId, title });
    setAddingCardColId(null);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    router.refresh();
  }

  function handleMobileAddCard() {
    const col = board.columns[mobileColIdx];
    if (col) void handleAddCard(col.id);
  }

  function handleDragStart(e: DragStartEvent) {
    const id = String(e.active.id);
    const type = e.active.data.current?.type;
    if (type === "column") {
      setActiveCard(null);
      setActiveColumnId(id);
    } else {
      setActiveColumnId(null);
      setActiveCard(cardLookup.get(id) ?? null);
    }
  }

  async function handleDragEnd(e: DragEndEvent) {
    setActiveCard(null);
    setActiveColumnId(null);
    const { active, over } = e;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    // ——— Column reorder ———
    if (active.data.current?.type === "column") {
      const oldIndex = columns.findIndex((c) => c.id === activeId);
      // The drop target during a column drag is another column's sortable id
      // (a plain column id). It could also be the card-drop alias "col:X" —
      // unwrap that just in case.
      const overColId = overId.startsWith("col:")
        ? overId.slice("col:".length)
        : overId;
      const newIndex = columns.findIndex((c) => c.id === overColId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

      const prevColumns = columns;
      const nextColumns = arrayMove(columns, oldIndex, newIndex);
      setColumns(nextColumns);

      const res = await apiPost("/api/columns/reorder", {
        boardId: board.id,
        columnIds: nextColumns.map((c) => c.id),
      });
      if (res.error) {
        setColumns(prevColumns);
        window.alert(res.error);
        return;
      }
      router.refresh();
      return;
    }

    // ——— Card reorder (existing behavior) ———
    const sourceCol = findColumnByCardId(columns, activeId);
    if (!sourceCol) return;

    // The drop target may be:
    //  - a card id  → insert before that card
    //  - "col:<id>" → the explicit empty-area droppable of a column (append)
    //  - a plain column id → the column's own sortable handle (append)
    let destCol: BoardColumnWithCards | undefined;
    let destIndex: number;
    if (overId.startsWith("col:")) {
      const destColId = overId.slice("col:".length);
      destCol = columns.find((c) => c.id === destColId);
      if (!destCol) return;
      destIndex = destCol.cards.length;
    } else {
      const overColMatch = columns.find((c) => c.id === overId);
      if (overColMatch) {
        destCol = overColMatch;
        destIndex = destCol.cards.length;
      } else {
        destCol = findColumnByCardId(columns, overId);
        if (!destCol) return;
        destIndex = destCol.cards.findIndex((c) => c.id === overId);
      }
    }

    const prevColumns = columns;

    // Compute new ordering.
    let nextColumns: BoardColumnWithCards[];
    if (sourceCol.id === destCol.id) {
      const oldIndex = sourceCol.cards.findIndex((c) => c.id === activeId);
      if (oldIndex === -1 || oldIndex === destIndex) return;
      const newCards = arrayMove(sourceCol.cards, oldIndex, destIndex);
      nextColumns = columns.map((c) =>
        c.id === sourceCol.id ? { ...c, cards: newCards } : c,
      );
    } else {
      const moved = sourceCol.cards.find((c) => c.id === activeId);
      if (!moved) return;
      const updatedMoved: CardView = { ...moved, columnId: destCol.id };
      const newSource = sourceCol.cards.filter((c) => c.id !== activeId);
      const newDest = [...destCol.cards];
      newDest.splice(destIndex, 0, updatedMoved);
      nextColumns = columns.map((c) => {
        if (c.id === sourceCol.id) return { ...c, cards: newSource };
        if (c.id === destCol!.id) return { ...c, cards: newDest };
        return c;
      });
    }

    // Optimistic UI.
    setColumns(nextColumns);

    // Build the payload — full ordering for each touched column.
    const touched =
      sourceCol.id === destCol.id ? [sourceCol.id] : [sourceCol.id, destCol.id];
    const payload = {
      columns: touched.map((cid) => {
        const col = nextColumns.find((c) => c.id === cid);
        return {
          columnId: cid,
          cardIds: col ? col.cards.map((c) => c.id) : [],
        };
      }),
    };

    const res = await apiPost("/api/cards/reorder", payload);
    if (res.error) {
      // Revert on failure.
      setColumns(prevColumns);
      window.alert(res.error);
      return;
    }
    router.refresh();
  }

  const inProgressIdx = board.columns.findIndex(
    (c) => c.name === "In Progress",
  );
  const [colIdx, setColIdx] = useState(
    inProgressIdx >= 0 ? inProgressIdx : 0,
  );

  const totalCards = columns.reduce((s, c) => s + c.cards.length, 0);
  const mobileColIdx = Math.min(colIdx, Math.max(0, columns.length - 1));
  const mobileCol = columns[mobileColIdx];
  const mobileCards = mobileCol?.cards ?? [];

  const goPrev = () => setColIdx((i) => Math.max(0, i - 1));
  const goNext = () =>
    setColIdx((i) => Math.min(columns.length - 1, i + 1));

  return (
    <div className="flex flex-col h-full min-h-0 bg-ink-50">
      {/* Desktop board header */}
      <div className="hidden md:block px-6 pt-5 pb-4 border-b border-ink-200 bg-white flex-shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-1 text-xs text-ink-500">
            <Workspace name="Spark Agency" size={16} color="#4F46E5" />
            <span>Spark Agency</span>
            <I.ChevR size={12} className="text-ink-300" />
          </div>
          <AvatarStack members={members} size={28} max={5} />
        </div>
        <div className="flex items-center justify-between flex-wrap gap-3 mt-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-[22px] font-bold tracking-tight">
              {board.name}
            </h1>
            <button className="p-1 text-ink-400 hover:text-ink-700 rounded">
              <I.Pencil size={15} />
            </button>
            <span className="text-[11px] text-ink-500 font-medium bg-ink-100 rounded px-1.5 py-0.5 ml-1">
              {totalCards} cards
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-ink-500 hover:bg-ink-100 rounded-md">
              <I.Search size={16} />
            </button>
            <div className="w-px h-5 bg-ink-200" />
            <button
              type="button"
              onClick={handleAddColumn}
              disabled={addingCol}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-700 bg-white border border-ink-200 hover:bg-ink-50 disabled:opacity-60 rounded-md px-2.5 py-1.5"
            >
              <I.Plus size={14} /> {addingCol ? "Adding…" : "Add Column"}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold mr-1">
            Filter
          </span>
          <FilterChip label="Assignee" icon={<I.User size={12} />} />
          <FilterChip label="Priority" dot="#F43F5E" />
          <FilterChip label="Label" icon={<I.Tag size={12} />} />
          <FilterChip label="Due Date" icon={<I.Calendar size={12} />} />
          <button className="text-[12px] text-ink-500 hover:text-ink-800 ml-1">
            Clear
          </button>
        </div>
      </div>

      {/* Mobile board header */}
      <div className="md:hidden bg-white border-b border-ink-200 flex-shrink-0 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Workspace name="Spark Agency" size={22} color="#4F46E5" />
          <div>
            <div className="text-[13px] font-semibold leading-tight">
              {board.name}
            </div>
            <div className="text-[10.5px] text-ink-500 leading-tight">
              Spark Agency
            </div>
          </div>
        </div>
        <button className="p-2 rounded-md text-ink-600 hover:bg-ink-100">
          <I.Filter size={16} />
        </button>
      </div>

      <ConditionalDndContext
        enabled={mounted}
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveCard(null)}
      >
        {/* Desktop columns */}
        <div className="hidden md:flex flex-1 min-h-0 overflow-x-auto overflow-y-hidden">
          <ConditionalHorizontalSortableContext
            enabled={mounted}
            items={columns.map((c) => c.id)}
          >
            <div
              className="flex gap-4 p-5 h-full"
              style={{ minWidth: "max-content" }}
            >
              {columns.map((col) => (
                <KanbanColumn
                  key={col.id}
                  col={col}
                  onOpen={setOpenCardId}
                  onAddCard={handleAddCard}
                  adding={addingCardColId === col.id}
                  interactive={mounted}
                />
              ))}
              <button
                type="button"
                onClick={handleAddColumn}
                disabled={addingCol}
                className="w-[200px] flex-shrink-0 self-start text-left text-[12px] text-ink-500 hover:text-ink-800 hover:bg-white border border-dashed border-ink-300 rounded-xl px-3 py-3 transition flex items-center gap-1.5 disabled:opacity-60"
              >
                <I.Plus size={14} />{" "}
                {addingCol ? "Adding…" : "Add another column"}
              </button>
            </div>
          </ConditionalHorizontalSortableContext>
        </div>

        {/* Mobile single-column view (cards stay sortable within their column) */}
        <div className="md:hidden flex-1 flex flex-col min-h-0">
        <div className="bg-white border-b border-ink-100 px-4 py-3 flex items-center gap-3">
          <button
            onClick={goPrev}
            disabled={colIdx === 0}
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              colIdx === 0
                ? "text-ink-300 bg-ink-100"
                : "text-ink-700 bg-ink-100 hover:bg-ink-200"
            }`}
          >
            <I.ChevL size={16} />
          </button>
          <div className="flex-1 text-center">
            <div className="text-[15px] font-bold tracking-tight inline-flex items-center gap-2 justify-center">
              {mobileCol && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: columnTint(mobileCol.name) }}
                />
              )}
              {mobileCol?.name ?? "—"}
              <span className="text-[10.5px] font-semibold text-ink-500 bg-ink-100 rounded-md px-1.5 py-0.5">
                {mobileCards.length}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1 mt-1">
              {columns.map((c, i) => (
                <span
                  key={c.id}
                  className={`h-1 rounded-full transition-all ${
                    i === colIdx ? "w-5 bg-indigo-600" : "w-1 bg-ink-300"
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            onClick={goNext}
            disabled={colIdx === columns.length - 1}
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              colIdx === columns.length - 1
                ? "text-ink-300 bg-ink-100"
                : "text-ink-700 bg-ink-100 hover:bg-ink-200"
            }`}
          >
            <I.ChevR size={16} />
          </button>
        </div>
        <ConditionalSortableContext
          enabled={mounted}
          items={mobileCards.map((c) => c.id)}
        >
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {mobileCards.map((c) =>
              mounted ? (
                <SortableKanbanCard
                  key={c.id}
                  card={c}
                  onOpen={setOpenCardId}
                />
              ) : (
                <KanbanCard key={c.id} card={c} onOpen={setOpenCardId} />
              ),
            )}
            {mobileCards.length === 0 && (
              <div className="text-center text-[12px] text-ink-400 py-12">
                No cards in {mobileCol?.name ?? "this column"}.
              </div>
            )}
          </div>
        </ConditionalSortableContext>
        </div>

        {mounted && (
          <DragOverlay>
            {activeCard ? (
              <KanbanCard card={activeCard} onOpen={() => {}} preview />
            ) : null}
          </DragOverlay>
        )}
      </ConditionalDndContext>

      {/* Mobile FAB */}
      <button
        type="button"
        onClick={handleMobileAddCard}
        disabled={addingCardColId !== null}
        className="md:hidden fixed right-5 bottom-[76px] w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white flex items-center justify-center shadow-modal z-20"
      >
        <I.Plus size={22} strokeWidth={2.4} />
      </button>

      {openCardId && (
        <CardModal cardId={openCardId} onClose={() => setOpenCardId(null)} />
      )}
    </div>
  );
}
