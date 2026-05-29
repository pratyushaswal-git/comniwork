"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { I } from "@/components/icons";
import { Avatar } from "@/components/ui/Avatar";
import { useDialogs } from "@/components/ui/DialogProvider";
import { Workspace } from "@/components/ui/Workspace";
import { apiDelete, apiPatch, apiPost } from "@/lib/api-client";
import type { PendingInviteForWorkspace } from "@/lib/data/invites";
import type { UserLite } from "@/lib/data/view-models";

interface WorkspaceForSettings {
  id: string;
  name: string;
  slug: string;
  color: string;
  icon: string | null;
}

interface WorkspaceSettingsProps {
  workspace: WorkspaceForSettings;
  members: UserLite[];
  pendingInvites: PendingInviteForWorkspace[];
  currentUserId: string;
}

const COLOR_PALETTE = [
  "#4F46E5",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#F43F5E",
  "#8B5CF6",
  "#0EA5E9",
  "#64748B",
];

export function WorkspaceSettings({
  workspace,
  members: initialMembers,
  pendingInvites: initialPendingInvites,
  currentUserId,
}: WorkspaceSettingsProps) {
  const router = useRouter();
  const { confirm } = useDialogs();
  const [name, setName] = useState(workspace.name);
  const [color, setColor] = useState(workspace.color);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [members, setMembers] = useState<UserLite[]>(initialMembers);
  const [pendingInvites, setPendingInvites] = useState(initialPendingInvites);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteMsg, setInviteMsg] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState("");
  const [deleting, setDeleting] = useState(false);

  const dirty =
    name.trim() !== workspace.name || color !== workspace.color;

  async function handleSaveProfile() {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSavingProfile(true);
    setProfileMsg(null);
    const res = await apiPatch(`/api/workspaces/${workspace.id}`, {
      name: trimmed,
      color,
    });
    setSavingProfile(false);
    if (res.error) {
      setProfileMsg(res.error);
      return;
    }
    setProfileMsg("Saved");
    router.refresh();
    setTimeout(() => setProfileMsg(null), 2000);
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    const email = inviteEmail.trim();
    if (!email) return;
    // Client-side format check for instant feedback before hitting the API.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteMsg(null);
      setInviteError("Enter a valid email address.");
      return;
    }
    setInviting(true);
    setInviteError(null);
    setInviteMsg(null);
    const res = await apiPost(`/api/workspaces/${workspace.id}/invites`, {
      email,
    });
    setInviting(false);
    if (res.error) {
      setInviteError(res.error);
      return;
    }
    setInviteEmail("");
    setInviteMsg("Invitation sent.");
    router.refresh();
    setTimeout(() => setInviteMsg(null), 2500);
  }

  async function handleRevoke(inviteId: string) {
    setRevokingId(inviteId);
    const res = await apiDelete(`/api/invites/${inviteId}`);
    setRevokingId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setPendingInvites((curr) => curr.filter((i) => i.id !== inviteId));
    router.refresh();
  }

  async function handleRemove(userId: string) {
    const ok = await confirm({
      title: "Remove member?",
      message:
        "They lose access to all boards and notes in this workspace.",
      confirmLabel: "Remove",
      destructive: true,
    });
    if (!ok) return;
    setRemovingId(userId);
    const res = await apiDelete(
      `/api/workspaces/${workspace.id}/members/${userId}`,
    );
    setRemovingId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setMembers((curr) => curr.filter((m) => m.id !== userId));
    if (userId === currentUserId) {
      router.push("/dashboard");
      router.refresh();
      return;
    }
    router.refresh();
  }

  async function handleDelete() {
    if (confirmDelete !== workspace.name) return;
    setDeleting(true);
    const res = await apiDelete(`/api/workspaces/${workspace.id}`);
    if (res.error) {
      setDeleting(false);
      toast.error(res.error);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-[760px] mx-auto px-5 sm:px-8 py-8 space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3">
            <Workspace name={workspace.name} size={32} color={workspace.color} />
            <div>
              <h1 className="text-[22px] font-bold tracking-tight">
                Workspace settings
              </h1>
              <p className="text-sm text-ink-500">
                {workspace.name} · /{workspace.slug}
              </p>
            </div>
          </div>
        </div>

        {/* Profile */}
        <section className="bg-surface border border-ink-200 rounded-xl shadow-card overflow-hidden">
          <header className="px-5 py-4 border-b border-ink-100">
            <h2 className="text-sm font-semibold text-ink-800">Profile</h2>
            <p className="text-[12px] text-ink-500 mt-0.5">
              Workspace name and accent colour.
            </p>
          </header>
          <div className="p-5 space-y-5">
            <div>
              <label
                htmlFor="ws-name"
                className="block text-[12px] font-semibold text-ink-700 mb-1.5"
              >
                Name
              </label>
              <input
                id="ws-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm rounded-md border border-ink-200 bg-surface px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 focus:border-indigo-600/40"
              />
            </div>
            <div>
              <span className="block text-[12px] font-semibold text-ink-700 mb-1.5">
                Colour
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-md border transition ${
                      color === c
                        ? "ring-2 ring-offset-2 ring-indigo-600/40 border-transparent"
                        : "border-ink-200"
                    }`}
                    style={{ background: c }}
                    aria-label={`Pick colour ${c}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-ink-100">
              <div className="text-[12px] text-ink-500 min-h-[18px]">
                {profileMsg}
              </div>
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={!dirty || savingProfile || !name.trim()}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg px-3.5 py-2"
              >
                {savingProfile ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </section>

        {/* Members */}
        <section className="bg-surface border border-ink-200 rounded-xl shadow-card overflow-hidden">
          <header className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink-800">Members</h2>
              <p className="text-[12px] text-ink-500 mt-0.5">
                Invite an existing Comniwork user — they accept from their
                notifications. Every member has full access; no role tiers.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-ink-500 bg-ink-100 rounded-md px-2 py-0.5">
              {members.length}
            </span>
          </header>
          <form
            onSubmit={handleInvite}
            className="p-5 border-b border-ink-100 flex gap-2 flex-wrap"
          >
            <input
              type="email"
              required
              placeholder="teammate@example.com"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                setInviteError(null);
              }}
              className="flex-1 min-w-[200px] text-sm rounded-md border border-ink-200 bg-surface px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 focus:border-indigo-600/40"
            />
            <button
              type="submit"
              disabled={inviting || !inviteEmail.trim()}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium text-sm rounded-lg px-3.5 py-2"
            >
              <I.Plus size={14} /> {inviting ? "Inviting…" : "Invite member"}
            </button>
            {inviteError && (
              <div className="w-full text-[12px] text-rose-500">
                {inviteError}
              </div>
            )}
            {inviteMsg && (
              <div className="w-full text-[12px] text-emerald-600">
                {inviteMsg}
              </div>
            )}
          </form>

          {/* Pending invitations */}
          {pendingInvites.length > 0 && (
            <div className="border-b border-ink-100 bg-ink-50/40">
              <div className="px-5 pt-3 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-ink-500">
                Pending invitations
              </div>
              <ul>
                {pendingInvites.map((inv) => (
                  <li
                    key={inv.id}
                    className="flex items-center gap-3 px-5 py-2.5"
                  >
                    <div className="w-8 h-8 rounded-full border border-dashed border-ink-300 flex items-center justify-center text-ink-400 flex-shrink-0">
                      <I.Clock size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-ink-800 truncate">
                        {inv.invitedUser.email}
                      </div>
                      <div className="text-[11px] text-ink-500">
                        Invited · awaiting response
                      </div>
                    </div>
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-amber-600 bg-amber-500/10 rounded px-1.5 py-0.5">
                      Pending
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRevoke(inv.id)}
                      disabled={revokingId === inv.id}
                      className="text-[12px] font-medium text-ink-500 hover:text-rose-500 disabled:opacity-60 px-2 py-1 rounded-md hover:bg-rose-500/10"
                    >
                      {revokingId === inv.id ? "Revoking…" : "Revoke"}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <ul className="divide-y divide-ink-100">
            {members.map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-3 px-5 py-3 hover:bg-ink-50/60"
              >
                <Avatar member={m} size={32} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-ink-900 truncate">
                    {m.name}
                    {m.id === currentUserId && (
                      <span className="ml-2 text-[10.5px] font-semibold uppercase tracking-wider text-indigo-600">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-ink-500 truncate">
                    {m.email ?? "—"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(m.id)}
                  disabled={removingId === m.id}
                  className="text-[12px] font-medium text-ink-500 hover:text-rose-500 disabled:opacity-60 px-2 py-1 rounded-md hover:bg-rose-500/10"
                >
                  {removingId === m.id
                    ? "Removing…"
                    : m.id === currentUserId
                      ? "Leave"
                      : "Remove"}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Danger zone */}
        <section className="bg-surface border border-rose-500/40 rounded-xl shadow-card overflow-hidden">
          <header className="px-5 py-4 border-b border-rose-500/20 bg-rose-500/[.04]">
            <h2 className="text-sm font-semibold text-rose-600 flex items-center gap-2">
              <I.AlertTri size={14} /> Danger zone
            </h2>
            <p className="text-[12px] text-ink-500 mt-0.5">
              Permanently delete this workspace, all of its boards, cards, and
              notes. This can&apos;t be undone.
            </p>
          </header>
          <div className="p-5 space-y-3">
            <label
              htmlFor="ws-delete-confirm"
              className="block text-[12px] font-semibold text-ink-700"
            >
              Type the workspace name (<strong>{workspace.name}</strong>) to
              confirm:
            </label>
            <input
              id="ws-delete-confirm"
              type="text"
              value={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.value)}
              placeholder={workspace.name}
              className="w-full text-sm rounded-md border border-ink-200 bg-surface px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500/40"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleDelete}
                disabled={confirmDelete !== workspace.name || deleting}
                className="inline-flex items-center gap-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-medium text-sm rounded-lg px-3.5 py-2"
              >
                <I.Trash size={14} />{" "}
                {deleting ? "Deleting…" : "Delete workspace"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
