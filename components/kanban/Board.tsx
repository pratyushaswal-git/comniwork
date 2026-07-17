"use client";

import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type Announcements,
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
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";
import { Avatar, AvatarStack } from "@/components/ui/Avatar";
import { useDialogs } from "@/components/ui/DialogProvider";
import { Workspace } from "@/components/ui/Workspace";
import { apiDelete, apiPatch, apiPost } from "@/lib/api-client";
import { PRIO } from "@/lib/mock-data";
import type { Priority } from "@/types";
import type { BoardColumnWithCards, BoardWithData } from "@/lib/data/boards";
import {
  columnTint,
  type CardView,
  type UserLite,
} from "@/lib/data/view-models";
import { BoardArchiveDrawer } from "./BoardArchiveDrawer";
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
  announcements,
  children,
}: {
  announcements?: Announcements;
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
      accessibility={announcements ? { announcements } : undefined}
      collisionDetection={closestCorners}
      // Re-measure droppables on every layout change. Without this, after a
      // drag completes (optimistic setColumns + router.refresh) dnd-kit
      // re-uses the prior measurements, so the next drag's coordinate math
      // anchors to where the source card *was* before the layout
      // changed — usually (0, 0) of the columns container. Symptom: card
      // appears in the top-left corner of the page during the 2nd+ drag.
      measuring={{
        droppable: { strategy: MeasuringStrategy.Always },
      }}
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
  count,
  open,
  onToggle,
  children,
}: {
  label: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        className={`inline-flex items-center gap-1.5 text-[12px] font-medium border rounded-md px-2.5 py-1.5 transition ${
          count > 0 || open
            ? "text-indigo-700 bg-indigo-50 border-indigo-200"
            : "text-ink-700 bg-surface border-ink-200 hover:border-ink-300"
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
        <div className="absolute left-0 z-30 mt-1 w-56 max-h-[300px] overflow-y-auto bg-surface border border-ink-200 rounded-lg shadow-modal py-1.5 anim-drawer">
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
  children: ReactNode;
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

const PRIORITIES_ORDER: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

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
  const { confirm, prompt } = useDialogs();
  const search = useSearchParams();
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [addingCol, setAddingCol] = useState(false);
  const [addingCardColId, setAddingCardColId] = useState<string | null>(null);
  const [renamingBoard, setRenamingBoard] = useState(false);
  const [archiveDrawerOpen, setArchiveDrawerOpen] = useState(false);

  // Filters
  const [assigneeFilter, setAssigneeFilter] = useState<Set<string>>(new Set());
  const [priorityFilter, setPriorityFilter] = useState<Set<Priority>>(
    new Set(),
  );
  const [labelFilter, setLabelFilter] = useState<Set<string>>(new Set());
  const [openFilter, setOpenFilter] = useState<
    "assignee" | "priority" | "label" | null
  >(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement | null>(null);

  // Open CardModal from ?card=<id> in the URL (used by TaskRow links).
  useEffect(() => {
    const id = search.get("card");
    if (id) setOpenCardId(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Close the filter menu on outside click / Esc.
  useEffect(() => {
    if (!openFilter) return;
    function onPointer(e: MouseEvent) {
      if (!filterMenuRef.current?.contains(e.target as Node)) {
        setOpenFilter(null);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenFilter(null);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [openFilter]);

  // Local mirror of board.columns for optimistic drag-and-drop. Resets
  // whenever the server pushes new data (router.refresh after a mutation).
  const [columns, setColumns] = useState<BoardColumnWithCards[]>(board.columns);
  useEffect(() => {
    setColumns(board.columns);
  }, [board]);

  // The card currently being dragged — used for the DragOverlay preview.
  const [activeCard, setActiveCard] = useState<CardView | null>(null);
  // Captured pixel width of the source card at drag-start. The DragOverlay
  // positions itself at the source's coordinates and follows the pointer
  // delta from there, so its visible width MUST match the source — otherwise
  // the overlay drifts off the cursor (the symptom: card appears in the
  // top-left corner, far from where you're dragging).
  const [activeCardWidth, setActiveCardWidth] = useState<number | null>(null);
  // The column currently being dragged — tracked so DragOverlay can suppress
  // the floating-card preview during a column drag.
  const [, setActiveColumnId] = useState<string | null>(null);

  // Render dnd-kit (which generates random aria-describedby IDs) only after
  // mount, so SSR's HTML and the hydrated tree don't differ.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Render only one of the desktop / mobile branches at a time. Previously
  // both blocks were always in the DOM (hidden via `md:` Tailwind classes)
  // which meant a card visible in the mobile single-column view AND in the
  // desktop view registered two `useSortable({ id: card.id })` hooks with
  // the SAME id — dnd-kit's internal cache then gets confused on the next
  // drag. Symptom: cards in the column the mobile view defaults to
  // (In Progress) would start their overlay at (0, 0).
  //
  // SSR defaults to desktop (`isMobileView = false`); after mount we use
  // matchMedia to flip to mobile when the viewport is < 768px.
  const [isMobileView, setIsMobileView] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(max-width: 767px)");
    setIsMobileView(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobileView(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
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

  // Fresh column/card data for the DnD screen-reader announcements below
  // (read inside callbacks that would otherwise capture a stale closure).
  const liveRef = useRef({ columns, cardLookup });
  liveRef.current = { columns, cardLookup };

  // Resolve a droppable/draggable id to its column name. Over-ids are either
  // "col:<id>" (an empty column's drop area) or a card id.
  const columnNameForOver = (rawId: string | number): string | null => {
    const id = String(rawId);
    const cols = liveRef.current.columns;
    if (id.startsWith("col:")) {
      return cols.find((c) => c.id === id.slice(4))?.name ?? null;
    }
    return cols.find((c) => c.cards.some((cd) => cd.id === id))?.name ?? null;
  };

  const dndAnnouncements: Announcements = {
    onDragStart: ({ active }) => {
      const card = liveRef.current.cardLookup.get(String(active.id));
      return `Picked up card ${card?.title ?? ""}.`;
    },
    onDragOver: ({ active, over }) => {
      if (!over) return undefined;
      const card = liveRef.current.cardLookup.get(String(active.id));
      const col = columnNameForOver(over.id);
      return col ? `Card ${card?.title ?? ""} is over ${col}.` : undefined;
    },
    onDragEnd: ({ active, over }) => {
      const card = liveRef.current.cardLookup.get(String(active.id));
      if (!over) return `Card ${card?.title ?? ""} was dropped.`;
      const col = columnNameForOver(over.id);
      return `Card ${card?.title ?? ""} was dropped into ${col ?? "a column"}.`;
    },
    onDragCancel: ({ active }) => {
      const card = liveRef.current.cardLookup.get(String(active.id));
      return `Move cancelled. Card ${card?.title ?? ""} returned to its position.`;
    },
  };

  async function handleAddColumn() {
    if (addingCol) return;
    const name = (
      await prompt({
        title: "New column",
        label: "Column name",
        placeholder: "e.g. In Review",
        confirmLabel: "Add",
      })
    )?.trim();
    if (!name) return;
    setAddingCol(true);
    const res = await apiPost("/api/columns", { boardId: board.id, name });
    setAddingCol(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  async function handleRenameBoard() {
    const next = (
      await prompt({
        title: "Rename board",
        label: "Board name",
        initialValue: board.name,
        confirmLabel: "Rename",
      })
    )?.trim();
    if (!next || next === board.name) return;
    setRenamingBoard(true);
    const res = await apiPatch(`/api/boards/${board.id}`, { name: next });
    setRenamingBoard(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  async function handleAutoArchiveSetting() {
    const next = (
      await prompt({
        title: "Auto-archive Done cards",
        label: "Archive Done cards after how many days? (0 = off)",
        initialValue: String(board.autoArchiveDoneDays),
        confirmLabel: "Save",
      })
    )?.trim();
    if (!next) return;
    const n = Number(next);
    if (!Number.isInteger(n) || n < 0 || n > 365) {
      toast.error("Enter a whole number of days between 0 and 365.");
      return;
    }
    const res = await apiPatch(`/api/boards/${board.id}`, {
      autoArchiveDoneDays: n,
    });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(
      n === 0
        ? "Auto-archive disabled for this board."
        : `Done cards will auto-archive after ${n} day${n === 1 ? "" : "s"}.`,
    );
    router.refresh();
  }

  async function handleRenameColumn(columnId: string) {
    const col = columns.find((c) => c.id === columnId);
    if (!col) return;
    const next = (
      await prompt({
        title: "Rename column",
        label: "Column name",
        initialValue: col.name,
        confirmLabel: "Rename",
      })
    )?.trim();
    if (!next || next === col.name) return;
    const res = await apiPatch(`/api/columns/${columnId}`, { name: next });
    if (res.error) {
      toast.error(res.error);
      return;
    }
    router.refresh();
  }

  async function handleDeleteColumn(columnId: string) {
    const col = columns.find((c) => c.id === columnId);
    if (!col) return;
    const ok2 = await confirm({
      title: "Delete column?",
      message:
        col.cards.length > 0
          ? `"${col.name}" and its ${col.cards.length} card${col.cards.length === 1 ? "" : "s"} will be permanently deleted. This can't be undone.`
          : `"${col.name}" will be deleted.`,
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok2) return;
    const res = await apiDelete(`/api/columns/${columnId}`);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    // Optimistic remove
    setColumns((curr) => curr.filter((c) => c.id !== columnId));
    router.refresh();
  }

  async function handleArchiveAll(columnId: string) {
    const col = columns.find((c) => c.id === columnId);
    if (!col || col.cards.length === 0) return;
    const count = col.cards.length;
    const ok2 = await confirm({
      title: `Archive ${count} card${count === 1 ? "" : "s"}?`,
      message: `Every card in "${col.name}" will be moved to the board archive. You can restore them at any time.`,
      confirmLabel: "Archive",
    });
    if (!ok2) return;
    const res = await apiPost<{ archived: number }>(
      `/api/columns/${columnId}/archive-cards`,
    );
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setColumns((curr) =>
      curr.map((c) => (c.id === columnId ? { ...c, cards: [] } : c)),
    );
    toast.success(`Archived ${res.data?.archived ?? count} cards.`);
    router.refresh();
  }

  function toggleSet<T>(s: Set<T>, setter: (next: Set<T>) => void, value: T) {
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

  // Distinct labels in the dataset (workspace-wide labels live on cards).
  const allLabels = useMemo(() => {
    const map = new Map<string, { id: string; name: string; color: string }>();
    for (const col of columns)
      for (const c of col.cards)
        for (const l of c.labels) if (!map.has(l.id)) map.set(l.id, l);
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [columns]);

  const activeFilterCount =
    assigneeFilter.size + priorityFilter.size + labelFilter.size;

  // Apply filters at render time; drag-and-drop still operates on `columns`
  // (the full set), so we disable interactive drag while filters are active
  // to keep position re-packing safe.
  const displayColumns: BoardColumnWithCards[] = useMemo(() => {
    if (activeFilterCount === 0) return columns;
    return columns.map((col) => ({
      ...col,
      cards: col.cards.filter((c) => {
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
      }),
    }));
  }, [columns, activeFilterCount, assigneeFilter, priorityFilter, labelFilter]);

  const dragEnabled = mounted && activeFilterCount === 0;

  async function handleAddCard(columnId: string) {
    if (addingCardColId) return;
    const title = (
      await prompt({
        title: "New card",
        label: "Card title",
        placeholder: "What needs doing?",
        confirmLabel: "Add",
      })
    )?.trim();
    if (!title) return;
    setAddingCardColId(columnId);
    const res = await apiPost("/api/cards", { columnId, title });
    setAddingCardColId(null);
    if (res.error) {
      toast.error(res.error);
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
      setActiveCardWidth(null);
      setActiveColumnId(id);
    } else {
      setActiveColumnId(null);
      setActiveCard(cardLookup.get(id) ?? null);
      // Measure the source card's rendered width so the DragOverlay can
      // mirror it exactly. Prefer a live DOM lookup over the cached
      // active.rect.current.initial — when a card has just been remounted
      // (e.g. moved between columns last drag) the cached rect can still
      // reflect the previous position.
      const node = document.querySelector<HTMLElement>(
        `[data-card-id="${id}"]`,
      );
      const liveWidth = node?.getBoundingClientRect().width ?? 0;
      if (liveWidth > 0) {
        setActiveCardWidth(liveWidth);
      } else {
        const initial = e.active.rect.current.initial;
        setActiveCardWidth(initial?.width ?? null);
      }
    }
  }

  async function handleDragEnd(e: DragEndEvent) {
    setActiveCard(null);
    setActiveCardWidth(null);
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
        toast.error(res.error);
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
      toast.error(res.error);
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
  const mobileColIdx = Math.min(colIdx, Math.max(0, displayColumns.length - 1));
  const mobileCol = displayColumns[mobileColIdx];
  const mobileCards = mobileCol?.cards ?? [];

  const goPrev = () => setColIdx((i) => Math.max(0, i - 1));
  const goNext = () =>
    setColIdx((i) => Math.min(displayColumns.length - 1, i + 1));

  return (
    <div className="flex flex-col h-full min-h-0 bg-ink-50">
      {/* Desktop board header */}
      <div className="hidden md:block px-6 pt-5 pb-4 border-b border-ink-200 bg-surface flex-shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-1 text-xs text-ink-500">
            <Workspace name={board.workspaceName} size={16} color="#4F46E5" />
            <span>{board.workspaceName}</span>
            <I.ChevR size={12} className="text-ink-300" />
          </div>
          <AvatarStack members={members} size={28} max={5} />
        </div>
        <div className="flex items-center justify-between flex-wrap gap-3 mt-2">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-[22px] font-bold tracking-tight">
              {board.name}
            </h1>
            <button
              type="button"
              onClick={handleRenameBoard}
              disabled={renamingBoard}
              aria-label="Rename board"
              className="p-1 text-ink-400 hover:text-ink-700 rounded disabled:opacity-60"
            >
              <I.Pencil size={15} />
            </button>
            <button
              type="button"
              onClick={handleAutoArchiveSetting}
              aria-label="Auto-archive settings"
              title="Auto-archive Done cards"
              className="p-1 text-ink-400 hover:text-ink-700 rounded"
            >
              <I.Settings size={15} />
            </button>
            <span className="text-[11px] text-ink-500 font-medium bg-ink-100 rounded px-1.5 py-0.5 ml-1">
              {totalCards} cards
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setArchiveDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-700 bg-surface border border-ink-200 hover:bg-ink-50 rounded-md px-2.5 py-1.5"
            >
              <I.Archive size={14} /> Archive
            </button>
            <button
              type="button"
              onClick={handleAddColumn}
              disabled={addingCol}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-700 bg-surface border border-ink-200 hover:bg-ink-50 disabled:opacity-60 rounded-md px-2.5 py-1.5"
            >
              <I.Plus size={14} /> {addingCol ? "Adding…" : "Add Column"}
            </button>
          </div>
        </div>
        <div
          ref={filterMenuRef}
          className="flex items-center gap-2 mt-3 flex-wrap"
        >
          <span className="text-[11px] uppercase tracking-wider text-ink-400 font-semibold mr-1">
            Filter
          </span>
          <FilterChip
            label="Assignee"
            count={assigneeFilter.size}
            open={openFilter === "assignee"}
            onToggle={() =>
              setOpenFilter(openFilter === "assignee" ? null : "assignee")
            }
          >
            {members.length === 0 && (
              <div className="text-[12px] text-ink-400 px-3 py-2">
                No members.
              </div>
            )}
            {members.map((m) => (
              <FilterRow
                key={m.id}
                active={assigneeFilter.has(m.id)}
                onClick={() =>
                  toggleSet(assigneeFilter, setAssigneeFilter, m.id)
                }
              >
                <Avatar member={m} size={18} />
                <span className="truncate">{m.name}</span>
              </FilterRow>
            ))}
          </FilterChip>
          <FilterChip
            label="Priority"
            count={priorityFilter.size}
            open={openFilter === "priority"}
            onToggle={() =>
              setOpenFilter(openFilter === "priority" ? null : "priority")
            }
          >
            {PRIORITIES_ORDER.map((p) => (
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
            open={openFilter === "label"}
            onToggle={() =>
              setOpenFilter(openFilter === "label" ? null : "label")
            }
          >
            {allLabels.length === 0 && (
              <div className="text-[12px] text-ink-400 px-3 py-2">
                No labels in use.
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
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[12px] text-ink-500 hover:text-ink-800 ml-1 hover:underline"
            >
              Clear ({activeFilterCount})
            </button>
          )}
        </div>
      </div>

      {/* Mobile board header */}
      <div className="md:hidden bg-surface border-b border-ink-200 flex-shrink-0 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Workspace name={board.workspaceName} size={22} color="#4F46E5" />
          <div>
            <div className="text-[13px] font-semibold leading-tight">
              {board.name}
            </div>
            <div className="text-[10.5px] text-ink-500 leading-tight">
              {board.workspaceName}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setArchiveDrawerOpen(true)}
            className="p-2 rounded-md text-ink-600 hover:bg-ink-100"
            aria-label="Archive"
          >
            <I.Archive size={16} />
          </button>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="p-2 rounded-md text-ink-600 hover:bg-ink-100 relative"
            aria-label="Filters"
          >
            <I.Filter size={16} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[14px] h-[14px] text-[9px] font-bold text-white bg-indigo-600 rounded-full px-1">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <ConditionalDndContext
        enabled={dragEnabled}
        sensors={sensors}
        announcements={dndAnnouncements}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setActiveCard(null);
          setActiveCardWidth(null);
          setActiveColumnId(null);
        }}
      >
        {/* Desktop columns — only mounted when viewport is desktop, so cards
            in the In Progress column (the mobile view's default) don't get
            a duplicate `useSortable` hook registered with the same id. */}
        {!isMobileView && (
        <div className="hidden md:flex flex-1 min-h-0 overflow-x-auto overflow-y-hidden">
          <ConditionalHorizontalSortableContext
            enabled={dragEnabled}
            items={displayColumns.map((c) => c.id)}
          >
            <div
              className="flex gap-4 p-5 h-full"
              style={{ minWidth: "max-content" }}
            >
              {displayColumns.map((col) => (
                <KanbanColumn
                  key={col.id}
                  col={col}
                  onOpen={setOpenCardId}
                  onAddCard={handleAddCard}
                  onRenameColumn={handleRenameColumn}
                  onDeleteColumn={handleDeleteColumn}
                  onArchiveAll={handleArchiveAll}
                  adding={addingCardColId === col.id}
                  interactive={dragEnabled}
                />
              ))}
              <button
                type="button"
                onClick={handleAddColumn}
                disabled={addingCol}
                className="w-[200px] flex-shrink-0 self-start text-left text-[12px] text-ink-500 hover:text-ink-800 hover:bg-surface border border-dashed border-ink-300 rounded-xl px-3 py-3 transition flex items-center gap-1.5 disabled:opacity-60"
              >
                <I.Plus size={14} />{" "}
                {addingCol ? "Adding…" : "Add another column"}
              </button>
            </div>
          </ConditionalHorizontalSortableContext>
        </div>
        )}

        {/* Mobile single-column view — gated on isMobileView for the same
            duplicate-id-registration reason as the desktop block above. */}
        {isMobileView && (
        <div className="md:hidden flex-1 flex flex-col min-h-0">
        <div className="bg-surface border-b border-ink-100 px-4 py-3 flex items-center gap-3">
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
              {displayColumns.map((c, i) => (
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
            disabled={colIdx === displayColumns.length - 1}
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
          enabled={dragEnabled}
          items={mobileCards.map((c) => c.id)}
        >
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {mobileCards.map((c) =>
              dragEnabled ? (
                // See KanbanColumn.tsx for the rationale on the column-id
                // suffix in the key — forces remount when a card switches
                // columns so dnd-kit's measurement cache stays valid.
                <SortableKanbanCard
                  key={`${c.id}:${c.columnId}`}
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
        )}

        {mounted && (
          // dropAnimation={null} skips the snap-back animation. Without
          // this, the overlay animates from drop-point back to the source
          // card's location on release — and the source card position can
          // be stale or mid-animation, which contributes to the
          // first-drag "top-left flash" and corrupts measurements for any
          // drag that starts during the snap-back window.
          <DragOverlay dropAnimation={null}>
            {activeCard ? (
              <div style={activeCardWidth ? { width: activeCardWidth } : undefined}>
                <KanbanCard card={activeCard} onOpen={() => {}} preview />
              </div>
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

      {archiveDrawerOpen && (
        <BoardArchiveDrawer
          boardId={board.id}
          onClose={() => setArchiveDrawerOpen(false)}
          onRestored={() => router.refresh()}
        />
      )}

      {/* Mobile filter sheet */}
      {mobileFiltersOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="absolute bottom-0 inset-x-0 bg-surface rounded-t-2xl max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-ink-100">
              <h3 className="text-[15px] font-bold tracking-tight">Filters</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 text-ink-500 hover:bg-ink-100 rounded-md"
                aria-label="Close"
              >
                <I.X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-5">
              <FilterGroup label="Assignee" empty={members.length === 0 ? "No members." : null}>
                {members.map((m) => (
                  <FilterRow
                    key={m.id}
                    active={assigneeFilter.has(m.id)}
                    onClick={() =>
                      toggleSet(assigneeFilter, setAssigneeFilter, m.id)
                    }
                  >
                    <Avatar member={m} size={18} />
                    <span className="truncate">{m.name}</span>
                  </FilterRow>
                ))}
              </FilterGroup>
              <FilterGroup label="Priority">
                {PRIORITIES_ORDER.map((p) => (
                  <FilterRow
                    key={p}
                    active={priorityFilter.has(p)}
                    onClick={() =>
                      toggleSet(priorityFilter, setPriorityFilter, p)
                    }
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: PRIO[p].dot }}
                    />
                    <span>{p}</span>
                  </FilterRow>
                ))}
              </FilterGroup>
              <FilterGroup label="Label" empty={allLabels.length === 0 ? "No labels in use." : null}>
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
              </FilterGroup>
            </div>
            <div className="border-t border-ink-100 p-4 flex items-center justify-between">
              <button
                type="button"
                onClick={clearAllFilters}
                disabled={activeFilterCount === 0}
                className="text-[13px] font-medium text-ink-600 disabled:opacity-40"
              >
                Clear ({activeFilterCount})
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-[13px] font-semibold rounded-md px-3.5 py-2"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  empty,
  children,
}: {
  label: string;
  empty?: string | null;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-ink-500 font-bold mb-1.5">
        {label}
      </div>
      <div className="border border-ink-200 rounded-lg overflow-hidden">
        {empty ? (
          <div className="text-[12px] text-ink-400 px-3 py-2">{empty}</div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
