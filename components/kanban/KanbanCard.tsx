"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { I } from "@/components/icons";
import { AvatarStack } from "@/components/ui/Avatar";
import { DueDate } from "@/components/ui/DueDate";
import { LabelPill } from "@/components/ui/LabelPill";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import type { CardView } from "@/lib/data/view-models";
import { RECURRING_LABELS, type RecurringRule } from "@/lib/recurring-rules";

function recurringLabel(rule: string | null): string {
  if (!rule) return "Recurring";
  return RECURRING_LABELS[rule as RecurringRule] ?? rule;
}

interface KanbanCardProps {
  card: CardView;
  onOpen: (id: string) => void;
  // When true, the card is rendered as a static preview (e.g. inside a
  // DragOverlay) and is non-interactive.
  preview?: boolean;
}

// Visual body of a kanban card. Shared between Static and Sortable variants.
function CardBody({ card }: { card: CardView }) {
  return (
    <>
      {card.isRecurring && (
        <span
          className={
            card.recurringPaused
              ? "absolute top-2 right-2 inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-ink-500 bg-ink-100 border border-ink-200 rounded px-1.5 py-[2px]"
              : "absolute top-2 right-2 inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100 rounded px-1.5 py-[2px]"
          }
          title={recurringLabel(card.recurringRule)}
        >
          <I.Repeat size={9} /> {card.recurringPaused ? "Paused" : "Recurring"}
        </span>
      )}

      <div
        className={`flex items-center gap-1.5 flex-wrap ${
          card.isRecurring ? "pr-[78px]" : "pr-5"
        }`}
      >
        <PriorityBadge priority={card.priority} />
        {card.labels.map((l) => (
          <LabelPill key={l.id} label={l} />
        ))}
      </div>

      <div className="text-[13.5px] font-semibold text-ink-900 leading-snug mt-2 pr-1">
        {card.title}
      </div>

      {card.checklist.total > 0 && (
        <div className="mt-2.5">
          <div className="flex items-center justify-between text-[10px] text-ink-500 mb-1">
            <span className="inline-flex items-center gap-1">
              <I.Check size={11} /> Checklist
            </span>
            <span className="font-semibold text-ink-700">
              {card.checklist.done}/{card.checklist.total}
            </span>
          </div>
          <div className="h-1 bg-ink-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{
                width: `${
                  (card.checklist.done / card.checklist.total) * 100
                }%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2 text-ink-400">
          <DueDate value={card.due} state={card.dueState} />
          {card.comments > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-500">
              <I.Comment size={12} />
              {card.comments}
            </span>
          )}
          {card.attachments > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-500">
              <I.Paperclip size={12} />
              {card.attachments}
            </span>
          )}
        </div>
        <div className="flex">
          {card.assignees.length > 0 ? (
            <AvatarStack members={card.assignees} size={22} />
          ) : (
            <div className="w-[22px] h-[22px] rounded-full border border-dashed border-ink-300" />
          )}
        </div>
      </div>
    </>
  );
}

// Static, non-draggable kanban card. Used on the server (SSR) and for the
// drag-overlay preview. No dnd-kit hooks → no hydration ID mismatch.
export function KanbanCard({ card, onOpen, preview = false }: KanbanCardProps) {
  return (
    <div
      onClick={() => !preview && onOpen(card.id)}
      className={`kcard bg-surface rounded-lg border border-ink-200 p-3 shadow-card relative ${
        preview ? "cursor-grabbing shadow-modal" : "cursor-pointer"
      }`}
    >
      <CardBody card={card} />
    </div>
  );
}

// Draggable variant — wires up dnd-kit's useSortable. Used by Board after
// `mounted` flips so SSR never registers a sortable item.
export function SortableKanbanCard({
  card,
  onOpen,
}: Omit<KanbanCardProps, "preview">) {
  const sortable = useSortable({
    id: card.id,
    data: { type: "card", cardId: card.id, columnId: card.columnId },
  });

  // Only carry the CSS transition while we actually have a transform to
  // animate. Leaving `transition` set when the transform is null keeps the
  // post-drop slide-back animating from offset → 0 for ~200ms; if the user
  // starts a new drag during that window, the source card's
  // getBoundingClientRect returns a mid-animation rect and the next drag's
  // overlay anchors to the wrong place.
  const style = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transform ? sortable.transition : undefined,
    opacity: sortable.isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={sortable.setNodeRef}
      style={style}
      {...sortable.attributes}
      {...sortable.listeners}
      onClick={() => onOpen(card.id)}
      data-card-id={card.id}
      className="kcard bg-surface rounded-lg border border-ink-200 p-3 shadow-card relative cursor-pointer"
    >
      <CardBody card={card} />
    </div>
  );
}
