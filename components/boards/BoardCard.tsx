"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { I } from "@/components/icons";
import { apiDelete, apiPatch } from "@/lib/api-client";

interface BoardCardProps {
  id: string;
  name: string;
  description: string | null;
  href: string;
}

export function BoardCard({ id, name, description, href }: BoardCardProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);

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

  async function handleRename(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    const next = window.prompt("Rename board", name)?.trim();
    if (!next || next === name) return;
    setBusy(true);
    const res = await apiPatch(`/api/boards/${id}`, { name: next });
    setBusy(false);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    router.refresh();
  }

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    if (
      !window.confirm(
        `Delete board "${name}" and every card on it? This can't be undone.`,
      )
    )
      return;
    setBusy(true);
    const res = await apiDelete(`/api/boards/${id}`);
    setBusy(false);
    if (res.error) {
      window.alert(res.error);
      return;
    }
    router.refresh();
  }

  return (
    <Link
      href={href}
      className={`kcard relative bg-white border border-ink-200 rounded-xl p-5 shadow-card transition group ${
        busy ? "opacity-60 pointer-events-none" : ""
      }`}
    >
      <div className="flex items-center justify-between text-ink-400 mb-3">
        <I.Board size={18} />
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            aria-label="Board options"
            className="p-1 -mr-1 text-ink-400 hover:text-ink-700 hover:bg-ink-100 rounded transition"
          >
            <I.Dots size={14} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-[calc(100%+4px)] z-20 w-44 bg-white border border-ink-200 rounded-lg shadow-modal overflow-hidden anim-drawer">
              <button
                type="button"
                onClick={handleRename}
                className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] text-ink-700 hover:bg-ink-50 text-left"
              >
                <I.Pencil size={13} /> Rename board
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] text-rose-600 hover:bg-rose-50 text-left"
              >
                <I.Trash size={13} /> Delete board
              </button>
            </div>
          )}
        </div>
      </div>
      <h2 className="text-[16px] font-semibold text-ink-900 group-hover:text-indigo-600 transition">
        {name}
      </h2>
      {description && (
        <p className="text-[13px] text-ink-500 mt-1 clamp-2">{description}</p>
      )}
    </Link>
  );
}
