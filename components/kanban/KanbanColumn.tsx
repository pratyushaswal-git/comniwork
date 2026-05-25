"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { HTMLAttributes, ReactNode } from "react";
import { I } from "@/components/icons";
import type { BoardColumnWithCards } from "@/lib/data/boards";
import { columnTint } from "@/lib/data/view-models";
import { KanbanCard, SortableKanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  col: BoardColumnWithCards;
  onOpen: (id: string) => void;
  onAddCard: (columnId: string) => void;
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
  adding,
  interactive,
}: KanbanColumnProps) {
  return interactive ? (
    <SortableKanbanColumnInner
      col={col}
      onOpen={onOpen}
      onAddCard={onAddCard}
      adding={adding}
    />
  ) : (
    <StaticKanbanColumnInner
      col={col}
      onOpen={onOpen}
      onAddCard={onAddCard}
      adding={adding}
    />
  );
}

interface InnerProps {
  col: BoardColumnWithCards;
  onOpen: (id: string) => void;
  onAddCard: (columnId: string) => void;
  adding: boolean;
}

function StaticKanbanColumnInner({
  col,
  onOpen,
  onAddCard,
  adding,
}: InnerProps) {
  return (
    <ColumnShell col={col} isOver={false} onAddCard={onAddCard} adding={adding}>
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

  const style = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
    opacity: sortable.isDragging ? 0.4 : 1,
  };

  const cardIds = col.cards.map((c) => c.id);

  return (
    <ColumnShell
      col={col}
      isOver={cardDrop.isOver}
      onAddCard={onAddCard}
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
          <SortableKanbanCard key={c.id} card={c} onOpen={onOpen} />
        ))}
      </SortableContext>
    </ColumnShell>
  );
}

function ColumnShell({
  col,
  isOver,
  onAddCard,
  adding,
  dropRef,
  style,
  headerDragProps,
  children,
}: {
  col: BoardColumnWithCards;
  isOver: boolean;
  onAddCard: (columnId: string) => void;
  adding: boolean;
  dropRef?: (node: HTMLElement | null) => void;
  style?: React.CSSProperties;
  // Spread onto the drag-handle area inside the header (the name+count
  // region — NOT the +/⋯ buttons). Only present in the sortable variant.
  headerDragProps?: HTMLAttributes<HTMLDivElement>;
  children: ReactNode;
}) {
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
          <span className="text-[11px] font-medium text-ink-500 bg-white border border-ink-200 rounded-md px-1.5 py-[1px] flex-shrink-0">
            {col.cards.length}
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onAddCard(col.id)}
            disabled={adding}
            className="p-1 text-ink-400 hover:text-ink-700 hover:bg-white/80 rounded disabled:opacity-60"
          >
            <I.PlusSm />
          </button>
          <button
            type="button"
            className="p-1 text-ink-400 hover:text-ink-700 hover:bg-white/80 rounded"
          >
            <I.Dots size={14} />
          </button>
        </div>
      </div>
      <div className="px-2 pb-2 space-y-2 overflow-y-auto flex-1 min-h-[40px]">
        {children}
        <button
          type="button"
          onClick={() => onAddCard(col.id)}
          disabled={adding}
          className="w-full text-left text-[12px] text-ink-500 hover:text-indigo-600 hover:bg-white rounded-md px-2 py-1.5 transition flex items-center gap-1.5 disabled:opacity-60"
        >
          <I.PlusSm /> {adding ? "Adding…" : "Add a card"}
        </button>
      </div>
    </div>
  );
}
