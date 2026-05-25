"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { I } from "@/components/icons";
import { apiPost } from "@/lib/api-client";

interface NewBoardButtonProps {
  workspaceId: string;
  workspaceSlug: string;
}

export function NewBoardButton({
  workspaceId,
  workspaceSlug,
}: NewBoardButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handle() {
    if (busy) return;
    const name = window.prompt("Board name")?.trim();
    if (!name) return;
    setBusy(true);
    const res = await apiPost<{ id: string }>("/api/boards", {
      workspaceId,
      name,
    });
    setBusy(false);
    if (res.error || !res.data) {
      window.alert(res.error ?? "Failed to create board.");
      return;
    }
    router.push(`/${workspaceSlug}/boards/${res.data.id}`);
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handle}
      disabled={busy}
      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg px-3.5 py-2 shadow-card"
    >
      <I.Plus size={16} /> {busy ? "Creating…" : "New Board"}
    </button>
  );
}
