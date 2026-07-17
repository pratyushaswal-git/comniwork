"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { I } from "@/components/icons";
import type { BoardColumnWithCards } from "@/lib/data/boards";
import { columnTint } from "@/lib/data/view-models";
import { KanbanCard, SortableKanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  col: BoardColumnWithCards;
  onOpen: (id: string) => void;
  onAddCard: (columnId: string) => void;
  onRenameColumn: (columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onArchiveAll: (columnId: string) => void;
  adding: boolean;
  // When true, wires up dnd-kit (sortable cards + droppable column +
  // sortable column for column reordering). Off during SSR / first paint
  // to avoid hydration ID mismatches.
  interactive: boolean;
}

export function KanbanColumn({
  col,
  onOpen,
  onAddCard,
  onRenameColumn,
  onDeleteColumn,
  onArchiveAll,
  adding,
  interactive,
}: KanbanColumnProps) {
  return interactive ? (
    <SortableKanbanColumnInner
      col={col}
      onOpen={onOpen}
      onAddCard={onAddCard}
      onRenameColumn={onRenameColumn}
      onDeleteColumn={onDeleteColumn}
      onArchiveAll={onArchiveAll}
      adding={adding}
    />
  ) : (
    <StaticKanbanColumnInner
      col={col}
      onOpen={onOpen}
      onAddCard={onAddCard}
      onRenameColumn={onRenameColumn}
      onDeleteColumn={onDeleteColumn}
      onArchiveAll={onArchiveAll}
      adding={adding}
    />
  );
}

interface InnerProps {
  col: BoardColumnWithCards;
  onOpen: (id: string) => void;
  onAddCard: (columnId: string) => void;
  onRenameColumn: (columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onArchiveAll: (columnId: string) => void;
  adding: boolean;
}

function StaticKanbanColumnInner({
  col,
  onOpen,
  onAddCard,
  onRenameColumn,
  onDeleteColumn,
  onArchiveAll,
  adding,
}: InnerProps) {
  return (
    <ColumnShell
      col={col}
      isOver={false}
      onAddCard={onAddCard}
      onRenameColumn={onRenameColumn}
      onDeleteColumn={onDeleteColumn}
      onArchiveAll={onArchiveAll}
      adding={adding}
    >
      {col.cards.map((c) => (
        <KanbanCard key={c.id} card={c} onOpen={onOpen} />
      ))}
    </ColumnShell>
  );
}

function SortableKanbanColumnInner({
  col,
  onOpen,
  onAddCard,
  onRenameColumn,
  onDeleteColumn,
  onArchiveAll,
  adding,
}: InnerProps) {
  // The column is itself a sortable item (for column reorder). Its sortable
  // id is the column id; dragData.type === 'column' lets handleDragEnd
  // distinguish from card drags.
  const sortable = useSortable({
    id: col.id,
    data: { type: "column", columnId: col.id },
  });

  // Separate droppable for "drop a card into this column" — its id is
  // prefixed so it never collides with the column's own sortable id (cards
  // also drop *onto* the sortable column itself; this droppable adds an
  // explicit empty-area target so dropping below the last card still works).
  const cardDrop = useDroppable({
    id: `col:${col.id}`,
    data: { type: "column", columnId: col.id },
  });

  // Only carry the CSS transition while we actually have a transform to
  // animate. See the matching note in KanbanCard.tsx — leaving the
  // transition unconditionally lets the post-drop slide-back corrupt the
  // next drag's source measurement.
  const style = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transform ? sortable.transition : undefined,
    opacity: sortable.isDragging ? 0.4 : 1,
  };

  const cardIds = col.cards.map((c) => c.id);

  return (
    <ColumnShell
      col={col}
      isOver={cardDrop.isOver}
      onAddCard={onAddCard}
      onRenameColumn={onRenameColumn}
      onDeleteColumn={onDeleteColumn}
      onArchiveAll={onArchiveAll}
      adding={adding}
      dropRef={(node) => {
        sortable.setNodeRef(node);
        cardDrop.setNodeRef(node);
      }}
      style={style}
      headerDragProps={{
        ...sortable.listeners,
        ...sortable.attributes,
      }}
    >
      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        {col.cards.map((c) => (
          // Key includes the column id so that when a card moves between
          // columns React unmounts/remounts the SortableKanbanCard. Without
          // this, useSortable keeps its measurement cache from the source
          // column — symptom: re-dragging a just-moved card starts the
          // overlay at (0, 0) instead of under the cursor.
          <SortableKanbanCard
            key={`${c.id}:${col.id}`}
            card={c}
            onOpen={onOpen}
          />
        ))}
      </SortableContext>
    </ColumnShell>
  );
}

function ColumnShell({
  col,
  isOver,
  onAddCard,
  onRenameColumn,
  onDeleteColumn,
  onArchiveAll,
  adding,
  dropRef,
  style,
  headerDragProps,
  children,
}: {
  col: BoardColumnWithCards;
  isOver: boolean;
  onAddCard: (columnId: string) => void;
  onRenameColumn: (columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onArchiveAll: (columnId: string) => void;
  adding: boolean;
  dropRef?: (node: HTMLElement | null) => void;
  style?: React.CSSProperties;
  // Spread onto the drag-handle area inside the header (the name+count
  // region — NOT the +/⋯ buttons). Only present in the sortable variant.
  headerDragProps?: HTMLAttributes<HTMLDivElement>;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <div
      ref={dropRef}
      style={style}
      className={`w-[296px] flex-shrink-0 flex flex-col bg-ink-100/70 rounded-xl border ${
        isOver ? "border-indigo-400 bg-indigo-50/60" : "border-ink-200/80"
      }`}
    >
      <div className="flex items-center gap-2 px-3 py-3">
        <div
          {...(headerDragProps ?? {})}
          className={`flex items-center gap-2 flex-1 min-w-0 ${
            headerDragProps ? "cursor-grab active:cursor-grabbing" : ""
          }`}
        >
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: columnTint(col.name, col.color) }}
          />
          <span className="text-[13px] font-semibold text-ink-800 truncate">
            {col.name}
          </span>
          <span className="text-[11px] font-medium text-ink-500 bg-surface border border-ink-200 rounded-md px-1.5 py-[1px] flex-shrink-0">
            {col.cards.length}
          </span>
        </div>
        <div ref={menuRef} className="flex items-center gap-0.5 relative">
          <button
            type="button"
            onClick={() => onAddCard(col.id)}
            disabled={adding}
            className="p-1 text-ink-400 hover:text-ink-700 hover:bg-surface/80 rounded disabled:opacity-60"
            aria-label="Add card"
          >
            <I.PlusSm />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="p-1 text-ink-400 hover:text-ink-700 hover:bg-surface/80 rounded"
            aria-label="Column options"
          >
            <I.Dots size={14} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-[calc(100%+4px)] z-20 w-44 bg-surface border border-ink-200 rounded-lg shadow-modal overflow-hidden anim-drawer">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onRenameColumn(col.id);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] text-ink-700 hover:bg-ink-50 text-left"
              >
                <I.Pencil size={13} /> Rename column
              </button>
              {col.cards.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onArchiveAll(col.id);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] text-ink-700 hover:bg-ink-50 text-left"
                >
                  <I.Archive size={13} /> Archive all cards
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDeleteColumn(col.id);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] text-rose-600 hover:bg-rose-50 text-left"
              >
                <I.Trash size={13} /> Delete column
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="px-2 pb-2 space-y-2 overflow-y-auto flex-1 min-h-[40px]">
        {children}
        <button
          type="button"
          onClick={() => onAddCard(col.id)}
          disabled={adding}
          className="w-full text-left text-[12px] text-ink-500 hover:text-indigo-600 hover:bg-surface rounded-md px-2 py-1.5 transition flex items-center gap-1.5 disabled:opacity-60"
        >
          <I.PlusSm /> {adding ? "Adding…" : "Add a card"}
        </button>
      </div>
    </div>
  );
}
