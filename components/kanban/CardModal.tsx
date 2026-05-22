"use client";

import { useEffect, useState, type ReactNode } from "react";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { Checkbox } from "@/components/ui/Checkbox";
import { LabelPill } from "@/components/ui/LabelPill";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { Toggle } from "@/components/ui/Toggle";
import { Workspace } from "@/components/ui/Workspace";
import { ALL_CARDS } from "@/lib/mock-data";

interface ChecklistItem {
  id: number;
  text: string;
  checked: boolean;
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-ink-500 mb-1.5">
        {label}
      </div>
      {children}
    </div>
  );
}

interface CardModalProps {
  cardId: string;
  onClose: () => void;
}

export function CardModal({ cardId, onClose }: CardModalProps) {
  const card =
    ALL_CARDS.find((c) => c.id === cardId) ||
    ALL_CARDS.find((c) => c.id === "c2")!;

  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: 1, text: "Wireframe key sections", checked: true },
    { id: 2, text: "Define color palette", checked: true },
    { id: 3, text: "Mock hero with imagery", checked: false },
    { id: 4, text: "Build navigation states", checked: false },
    { id: 5, text: "Spec interactions for dev", checked: false },
  ]);
  const [recurring, setRecurring] = useState(true);
  const [comment, setComment] = useState("");

  const checkedCount = checklist.filter((c) => c.checked).length;
  const pct = Math.round((checkedCount / checklist.length) * 100);

  const toggleItem = (id: number) =>
    setChecklist((cs) =>
      cs.map((c) => (c.id === id ? { ...c, checked: !c.checked } : c)),
    );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink-900/50 backdrop-blur-sm anim-fade"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="anim-modal bg-white rounded-2xl shadow-modal w-full max-w-[1080px] max-h-[92dvh] flex flex-col md:flex-row overflow-y-auto"
      >
        {/* Left panel */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex items-start justify-between px-5 sm:px-7 pt-6 pb-3">
            <div className="text-[11px] text-ink-500 font-medium flex items-center gap-1 flex-wrap">
              <Workspace name="Spark Agency" size={14} color="#4F46E5" />
              Spark Agency
              <I.ChevR size={11} className="text-ink-300" />
              Client Projects
              <I.ChevR size={11} className="text-ink-300" />
              <span className="text-ink-700 font-semibold">In Progress</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-ink-100 text-ink-500 -mt-1 -mr-2 md:hidden"
            >
              <I.X size={18} />
            </button>
          </div>

          <div className="px-5 sm:px-7 pb-2">
            <input
              defaultValue={card.title}
              className="editable-title w-full text-[22px] sm:text-[26px] font-bold tracking-tight bg-transparent border-none outline-none leading-tight"
            />
            <div className="flex items-center gap-1.5 flex-wrap mt-3">
              <PriorityBadge priority={card.priority} size="md" />
              {card.labels.map((l) => (
                <LabelPill key={l} id={l} />
              ))}
              {card.recurring && (
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-600 bg-ink-100 rounded-md px-2 py-1 font-medium">
                  <I.Repeat size={12} /> Recurring
                </span>
              )}
            </div>
          </div>

          <div className="px-5 sm:px-7 pb-6">
            {/* Description */}
            <section className="mt-6">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-2">
                Description
              </h3>
              <div className="text-[14px] text-ink-700 leading-relaxed space-y-2.5">
                <p>
                  Create the homepage mockup for the client&apos;s new product
                  site. The design should reflect the new brand direction we
                  agreed on in last week&apos;s sync and prioritize conversion
                  above the fold.
                </p>
                <p>
                  Reference the moodboard in the{" "}
                  <a
                    href="#"
                    className="text-indigo-600 hover:underline font-medium"
                  >
                    Brand v2
                  </a>{" "}
                  folder, and align typography with the system Maya drafted.
                </p>
              </div>
            </section>

            {/* Checklist */}
            <section className="mt-7">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 inline-flex items-center gap-2">
                  <I.Check size={12} /> Pre-launch checklist
                </h3>
                <span className="text-[11px] font-semibold text-ink-700">
                  {checkedCount}/{checklist.length} · {pct}%
                </span>
              </div>
              <div className="h-1.5 bg-ink-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <ul className="mt-3 space-y-1">
                {checklist.map((item) => (
                  <li
                    key={item.id}
                    className="group flex items-center gap-3 px-2 py-1.5 rounded-md hover:bg-ink-50 cursor-pointer"
                    onClick={() => toggleItem(item.id)}
                  >
                    <Checkbox
                      checked={item.checked}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span
                      className={`text-[13.5px] ${
                        item.checked
                          ? "line-through text-ink-400"
                          : "text-ink-800"
                      }`}
                    >
                      {item.text}
                    </span>
                    <button className="ml-auto opacity-0 group-hover:opacity-100 p-1 text-ink-400 hover:text-ink-700">
                      <I.DotsV size={14} />
                    </button>
                  </li>
                ))}
              </ul>
              <button className="text-[12px] text-ink-500 hover:text-indigo-600 inline-flex items-center gap-1 mt-1.5 ml-1">
                <I.PlusSm /> Add item
              </button>
            </section>

            {/* Activity */}
            <section className="mt-7">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-3">
                Activity
              </h3>
              <ul className="space-y-2.5">
                <li className="flex gap-3 text-[13px]">
                  <Avatar member="riya" size={22} />
                  <div className="text-ink-700">
                    <strong className="font-semibold">Riya</strong> moved this
                    to <strong className="font-semibold">In Progress</strong>
                    <span className="text-ink-400 ml-2">· 2h ago</span>
                  </div>
                </li>
                <li className="flex gap-3 text-[13px]">
                  <Avatar member="maya" size={22} />
                  <div className="text-ink-700">
                    <strong className="font-semibold">Maya</strong> added a
                    checklist with 5 items
                    <span className="text-ink-400 ml-2">· 1d ago</span>
                  </div>
                </li>
                <li className="flex gap-3 text-[13px]">
                  <Avatar member="alex" size={22} />
                  <div className="text-ink-700">
                    <strong className="font-semibold">Alex</strong> set priority
                    to{" "}
                    <span className="text-rose-500 font-semibold">URGENT</span>
                    <span className="text-ink-400 ml-2">· 3d ago</span>
                  </div>
                </li>
              </ul>
            </section>

            {/* Comments */}
            <section className="mt-7">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-3">
                Comments
              </h3>
              <ul className="space-y-4">
                <li className="flex gap-3">
                  <Avatar member="maya" size={28} />
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2">
                      <strong className="text-[13px] font-semibold">
                        Maya
                      </strong>
                      <span className="text-[11px] text-ink-400">
                        3 hours ago
                      </span>
                    </div>
                    <div className="text-[13.5px] text-ink-700 mt-0.5">
                      Riya — can we push the hero variant with the product shot?
                      Client liked it best in the review.
                    </div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Avatar member="riya" size={28} />
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2">
                      <strong className="text-[13px] font-semibold">
                        Riya
                      </strong>
                      <span className="text-[11px] text-ink-400">
                        2 hours ago
                      </span>
                    </div>
                    <div className="text-[13.5px] text-ink-700 mt-0.5">
                      On it. Pushing v3 by EOD with the product shot — also
                      tightening the CTA stack.
                    </div>
                  </div>
                </li>
              </ul>

              <div className="flex gap-3 mt-5 items-start">
                <Avatar member="alex" size={28} />
                <div className="flex-1 relative">
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={2}
                    placeholder="Add a comment…"
                    className="w-full text-[13.5px] bg-ink-50 focus:bg-white border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg px-3 py-2 outline-none resize-none transition"
                  />
                  <button
                    className={`absolute right-2 bottom-2 inline-flex items-center gap-1.5 text-[12px] font-semibold rounded-md px-2.5 py-1.5 ${
                      comment.trim()
                        ? "bg-indigo-600 text-white hover:bg-indigo-700"
                        : "bg-ink-100 text-ink-400"
                    }`}
                    disabled={!comment.trim()}
                  >
                    <I.Send size={12} /> Send
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Right panel */}
        <aside className="w-full md:w-[320px] bg-ink-50 border-t md:border-t-0 md:border-l border-ink-200 flex-shrink-0 flex flex-col">
          <div className="flex items-center justify-between px-5 pt-5 pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
              Details
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-ink-200 text-ink-500"
            >
              <I.X size={16} />
            </button>
          </div>
          <div className="px-5 pb-5 space-y-5 text-[12.5px]">
            <DetailRow label="Assignees">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 bg-white border border-ink-200 rounded-md px-1.5 py-1">
                  <Avatar member="riya" size={18} />
                  <span className="font-medium">Riya</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white border border-ink-200 rounded-md px-1.5 py-1">
                  <Avatar member="maya" size={18} />
                  <span className="font-medium">Maya</span>
                </div>
                <button className="inline-flex items-center gap-1 text-ink-500 hover:text-indigo-600 border border-dashed border-ink-300 rounded-md px-1.5 py-1 hover:border-indigo-300">
                  <I.PlusSm /> Assign
                </button>
              </div>
            </DetailRow>

            <DetailRow label="Due Date">
              <button className="w-full flex items-center justify-between bg-white border border-ink-200 hover:border-ink-300 rounded-md px-2.5 py-1.5">
                <span className="inline-flex items-center gap-1.5 text-ink-800 font-medium">
                  <I.Calendar size={13} className="text-ink-400" />
                  Wed, May 21 · 5:00 PM
                </span>
                <I.Pencil size={12} className="text-ink-400" />
              </button>
              <div className="text-[11px] text-amber-500 mt-1 ml-0.5 flex items-center gap-1">
                <I.Clock size={11} /> Due today
              </div>
            </DetailRow>

            <DetailRow label="Priority">
              <div className="bg-white border border-ink-200 rounded-md px-2.5 py-1.5 flex items-center justify-between cursor-pointer hover:border-ink-300">
                <PriorityBadge priority="URGENT" />
                <I.Chevron size={13} className="text-ink-400" />
              </div>
            </DetailRow>

            <DetailRow label="Labels">
              <div className="flex items-center gap-1.5 flex-wrap">
                <LabelPill id="design" />
                <LabelPill id="client" />
                <button className="text-[10px] font-medium text-ink-500 hover:text-indigo-600 border border-dashed border-ink-300 rounded px-1.5 py-[3px]">
                  + Add label
                </button>
              </div>
            </DetailRow>

            <DetailRow label="Recurring">
              <div className="bg-white border border-ink-200 rounded-md p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-ink-800 font-medium inline-flex items-center gap-1.5">
                    <I.Repeat size={13} className="text-indigo-600" />
                    {recurring ? "Active" : "Off"}
                  </span>
                  <Toggle on={recurring} onChange={setRecurring} />
                </div>
                {recurring && (
                  <>
                    <div className="mt-2 bg-ink-50 border border-ink-200 rounded px-2 py-1.5 flex items-center justify-between cursor-pointer">
                      <span className="text-ink-700">Every Monday</span>
                      <I.Chevron size={12} className="text-ink-400" />
                    </div>
                    <button
                      onClick={() => setRecurring(false)}
                      className="text-[11px] text-ink-500 hover:text-rose-500 mt-2"
                    >
                      Pause recurring
                    </button>
                  </>
                )}
              </div>
            </DetailRow>

            <DetailRow label="Attachments">
              <div className="bg-white border border-ink-200 rounded-md px-2.5 py-2 flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-ink-100 flex items-center justify-center flex-shrink-0">
                  <I.Paperclip size={14} className="text-ink-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-ink-800 font-medium truncate">
                    homepage-v3.fig
                  </div>
                  <div className="text-[10px] text-ink-500">
                    2.4 MB · added 1h ago
                  </div>
                </div>
                <button className="p-1 rounded hover:bg-ink-100 text-ink-500">
                  <I.Download size={14} />
                </button>
              </div>
              <button className="text-[11px] text-ink-500 hover:text-indigo-600 mt-1.5 inline-flex items-center gap-1">
                <I.PlusSm /> Add file
              </button>
            </DetailRow>

            <DetailRow label="Move to column">
              <div className="bg-white border border-ink-200 rounded-md px-2.5 py-1.5 flex items-center justify-between cursor-pointer hover:border-ink-300">
                <span className="text-ink-800 font-medium inline-flex items-center gap-2">
                  <I.Move size={13} className="text-ink-400" /> In Progress
                </span>
                <I.Chevron size={13} className="text-ink-400" />
              </div>
            </DetailRow>

            <div className="pt-3 border-t border-ink-200 text-[11px] text-ink-500 leading-relaxed">
              Created by{" "}
              <strong className="text-ink-700 font-semibold">Alex</strong> · 3
              days ago
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
