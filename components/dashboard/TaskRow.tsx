"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Checkbox } from "@/components/ui/Checkbox";
import { DueDate } from "@/components/ui/DueDate";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Workspace } from "@/components/ui/Workspace";
import { apiGet, apiPatch } from "@/lib/api-client";
import type { CardView } from "@/lib/data/view-models";

export function TaskRow({ card }: { card: CardView }) {
  const router = useRouter();
  const [toggling, setToggling] = useState(false);
  // Optimistic done-state. Initial value from the card view-model
  // ("done" dueState ↔ card is in a Done column).
  const [isDone, setIsDone] = useState(card.dueState === "done");

  const href = `/${card.workspaceSlug}/boards/${card.boardId}?card=${card.id}`;

  function goToCard() {
    router.push(href);
  }

  // Toggle the card between Done and "To Do" by patching its columnId.
  // We have to look up the destination column id from the board (we only
  // know the column *name* on the view-model), so this fetches the card
  // detail once to get availableColumns.
  async function handleToggle(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (toggling) return;
    setToggling(true);
    const wantsDone = !isDone;
    setIsDone(wantsDone); // optimistic
    try {
      const detail = await apiGet<{
        availableColumns: { id: string; name: string }[];
      }>(`/api/cards/${card.id}`);
      if (detail.error || !detail.data) {
        throw new Error(detail.error ?? "Failed to load card.");
      }
      const targetName = wantsDone ? "done" : "to do";
      const target = detail.data.availableColumns.find(
        (c) => c.name.toLowerCase() === targetName,
      );
      if (!target) {
        throw new Error(
          wantsDone
            ? "This board has no Done column."
            : "This board has no To Do column.",
        );
      }
      const res = await apiPatch(`/api/cards/${card.id}`, {
        columnId: target.id,
      });
      if (res.error) throw new Error(res.error);
      router.refresh();
    } catch (err) {
      setIsDone(!wantsDone);
      const msg = err instanceof Error ? err.message : "Failed to update card.";
      window.alert(msg);
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="group flex items-center gap-3 px-4 py-3 hover:bg-ink-50 transition">
      <button
        type="button"
        onClick={handleToggle}
        disabled={toggling}
        aria-label={isDone ? "Mark as not done" : "Mark as done"}
        className="flex-shrink-0 disabled:opacity-60"
      >
        <Checkbox checked={isDone} />
      </button>
      <button
        type="button"
        onClick={goToCard}
        className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-sm font-medium truncate ${
                isDone ? "line-through text-ink-400" : "text-ink-900"
              }`}
            >
              {card.title}
            </span>
            {card.isRecurring && (
              <I.Repeat size={12} className="text-ink-400 flex-shrink-0" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-1 text-[11px] text-ink-500">
            <span className="inline-flex items-center gap-1">
              <Workspace
                name={card.workspaceName}
                size={12}
                color={card.workspaceColor}
              />
              {card.workspaceName}
            </span>
            <span className="text-ink-300">·</span>
            <span>{card.boardName}</span>
          </div>
        </div>
        <PriorityBadge priority={card.priority} />
        <div className="hidden sm:block">
          <DueDate value={card.due} state={card.dueState} />
        </div>
        <div className="w-7 flex justify-end">
          {card.assignees.length > 0 ? (
            <Avatar member={card.assignees[0]} size={24} />
          ) : (
            <div className="w-6 h-6 rounded-full border border-dashed border-ink-300" />
          )}
        </div>
      </button>
    </div>
  );
}
