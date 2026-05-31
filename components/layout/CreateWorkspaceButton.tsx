"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CreateWorkspaceModal } from "@/components/layout/CreateWorkspaceModal";

// Button that opens the create-workspace modal and navigates to the new
// workspace on success. Usable from server components (e.g. the dashboard
// first-run welcome). Styling is caller-controlled via className/children.
export function CreateWorkspaceButton({
  className,
  children,
  // Fires after a workspace is created + navigation begins (e.g. to close a
  // surrounding sheet/menu).
  onCreated,
}: {
  className?: string;
  children?: ReactNode;
  onCreated?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        }
      >
        {children ?? "Create workspace"}
      </button>
      {open && (
        <CreateWorkspaceModal
          onClose={() => setOpen(false)}
          onCreated={(slug) => {
            setOpen(false);
            router.push(`/${slug}/boards`);
            router.refresh();
            onCreated?.();
          }}
        />
      )}
    </>
  );
}
