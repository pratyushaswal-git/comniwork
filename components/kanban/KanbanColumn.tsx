import { I } from "@/components/icons";
import type { BoardColumnWithCards } from "@/lib/data/boards";
import { columnTint } from "@/lib/data/view-models";
import { KanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  col: BoardColumnWithCards;
  onOpen: (id: string) => void;
  onAddCard: (columnId: string) => void;
  adding: boolean;
}

export function KanbanColumn({
  col,
  onOpen,
  onAddCard,
  adding,
}: KanbanColumnProps) {
  return (
    <div className="w-[296px] flex-shrink-0 flex flex-col bg-ink-100/70 rounded-xl border border-ink-200/80">
      <div className="flex items-center gap-2 px-3 py-3">
        <span
          className="w-2 h-2 rounded-full"
          style={{ background: columnTint(col.name, col.color) }}
        />
        <span className="text-[13px] font-semibold text-ink-800">
          {col.name}
        </span>
        <span className="text-[11px] font-medium text-ink-500 bg-white border border-ink-200 rounded-md px-1.5 py-[1px]">
          {col.cards.length}
        </span>
        <div className="ml-auto flex items-center gap-0.5">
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
      <div className="px-2 pb-2 space-y-2 overflow-y-auto flex-1 min-h-0">
        {col.cards.map((c) => (
          <KanbanCard key={c.id} card={c} onOpen={onOpen} />
        ))}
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
