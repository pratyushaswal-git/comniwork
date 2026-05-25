import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Checkbox } from "@/components/ui/Checkbox";
import { DueDate } from "@/components/ui/DueDate";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Workspace } from "@/components/ui/Workspace";
import type { CardView } from "@/lib/data/view-models";

export function TaskRow({ card }: { card: CardView }) {
  return (
    <div className="group flex items-center gap-3 px-4 py-3 hover:bg-ink-50 rounded-lg cursor-pointer transition">
      <Checkbox checked={false} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-ink-900 truncate">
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
    </div>
  );
}
