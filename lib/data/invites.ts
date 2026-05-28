import { prisma } from "@/lib/prisma";

export interface PendingInviteForUser {
  id: string;
  createdAt: string; // ISO
  workspace: { id: string; name: string; slug: string; color: string };
  invitedByName: string;
}

export interface PendingInviteForWorkspace {
  id: string;
  createdAt: string; // ISO
  invitedUser: { id: string; name: string; email: string };
}

// Invite an existing Comniwork user to a workspace by email. Creates a
// PENDING WorkspaceInvite (not a membership) and a notification so the
// invitee sees it in their bell dropdown. Re-inviting a previously
// declined user resets the row to PENDING via upsert.
export async function inviteMemberByEmail(
  workspaceId: string,
  email: string,
  invitedById: string,
) {
  const cleaned = email.trim().toLowerCase();
  if (!cleaned) throw new Error("Email is required.");

  const invitedUser = await prisma.user.findUnique({
    where: { email: cleaned },
  });
  if (!invitedUser) {
    throw new Error(
      "No Comniwork account with that email — they need to sign up first.",
    );
  }
  if (invitedUser.id === invitedById) {
    throw new Error("You're already a member of this workspace.");
  }

  const alreadyMember = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { userId: invitedUser.id, workspaceId },
    },
  });
  if (alreadyMember) {
    throw new Error("That person is already a member of this workspace.");
  }

  const [workspace, inviter] = await Promise.all([
    prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { name: true },
    }),
    prisma.user.findUnique({
      where: { id: invitedById },
      select: { name: true },
    }),
  ]);

  const invite = await prisma.workspaceInvite.upsert({
    where: {
      workspaceId_invitedUserId: {
        workspaceId,
        invitedUserId: invitedUser.id,
      },
    },
    update: {
      status: "PENDING",
      invitedById,
      respondedAt: null,
      createdAt: new Date(),
    },
    create: {
      workspaceId,
      invitedUserId: invitedUser.id,
      invitedById,
      status: "PENDING",
    },
  });

  // Best-effort notification — drives the bell badge via the existing
  // pipeline. linkTo carries the invite id as a marker so accept/decline
  // can mark it read.
  try {
    await prisma.notification.create({
      data: {
        type: "WORKSPACE_INVITE",
        message: `${inviter?.name ?? "Someone"} invited you to ${
          workspace?.name ?? "a workspace"
        }`,
        userId: invitedUser.id,
        linkTo: `invite:${invite.id}`,
      },
    });
  } catch (e) {
    console.error("invite notification failed", e);
  }

  return invite;
}

// Pending invites for the signed-in user — the actionable list in the
// notifications dropdown.
export async function getPendingInvitesForUser(
  userId: string,
): Promise<PendingInviteForUser[]> {
  const rows = await prisma.workspaceInvite.findMany({
    where: { invitedUserId: userId, status: "PENDING" },
    orderBy: { createdAt: "desc" },
    include: {
      workspace: { select: { id: true, name: true, slug: true, color: true } },
      invitedBy: { select: { name: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    createdAt: r.createdAt.toISOString(),
    workspace: r.workspace,
    invitedByName: r.invitedBy.name,
  }));
}

export async function getPendingInviteCountForUser(
  userId: string,
): Promise<number> {
  return prisma.workspaceInvite.count({
    where: { invitedUserId: userId, status: "PENDING" },
  });
}

// Pending invites for a workspace — shown in Workspace Settings.
export async function getWorkspacePendingInvites(
  workspaceId: string,
): Promise<PendingInviteForWorkspace[]> {
  const rows = await prisma.workspaceInvite.findMany({
    where: { workspaceId, status: "PENDING" },
    orderBy: { createdAt: "desc" },
    include: {
      invitedUser: { select: { id: true, name: true, email: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    createdAt: r.createdAt.toISOString(),
    invitedUser: r.invitedUser,
  }));
}

// Mark the marker notification (linkTo = "invite:<id>") read for a user.
async function markInviteNotificationRead(userId: string, inviteId: string) {
  try {
    await prisma.notification.updateMany({
      where: { userId, linkTo: `invite:${inviteId}` },
      data: { isRead: true },
    });
  } catch (e) {
    console.error("markInviteNotificationRead failed", e);
  }
}

// Accept an invite → become a workspace member. Guarded so only the
// invited user can accept, and only while PENDING.
export async function acceptInvite(inviteId: string, userId: string) {
  const invite = await prisma.workspaceInvite.findUnique({
    where: { id: inviteId },
  });
  if (!invite || invite.invitedUserId !== userId) {
    throw new Error("Invite not found.");
  }
  if (invite.status !== "PENDING") {
    throw new Error("This invite is no longer pending.");
  }

  await prisma.$transaction(async (tx) => {
    const existing = await tx.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId: invite.workspaceId,
        },
      },
    });
    if (!existing) {
      await tx.workspaceMember.create({
        data: { userId, workspaceId: invite.workspaceId },
      });
    }
    await tx.workspaceInvite.update({
      where: { id: inviteId },
      data: { status: "ACCEPTED", respondedAt: new Date() },
    });
  });

  await markInviteNotificationRead(userId, inviteId);
  return { workspaceId: invite.workspaceId };
}

export async function declineInvite(inviteId: string, userId: string) {
  const invite = await prisma.workspaceInvite.findUnique({
    where: { id: inviteId },
  });
  if (!invite || invite.invitedUserId !== userId) {
    throw new Error("Invite not found.");
  }
  if (invite.status !== "PENDING") {
    throw new Error("This invite is no longer pending.");
  }
  await prisma.workspaceInvite.update({
    where: { id: inviteId },
    data: { status: "DECLINED", respondedAt: new Date() },
  });
  await markInviteNotificationRead(userId, inviteId);
  return { id: inviteId };
}

// Revoke a pending invite (from Workspace Settings). Caller must be a
// member of the invite's workspace.
export async function revokeInvite(inviteId: string, byUserId: string) {
  const invite = await prisma.workspaceInvite.findUnique({
    where: { id: inviteId },
    select: { id: true, workspaceId: true, status: true, invitedUserId: true },
  });
  if (!invite) throw new Error("Invite not found.");
  const member = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: { userId: byUserId, workspaceId: invite.workspaceId },
    },
  });
  if (!member) throw new Error("Not allowed.");

  await prisma.workspaceInvite.delete({ where: { id: inviteId } });
  await markInviteNotificationRead(invite.invitedUserId, inviteId);
  return { id: inviteId };
}
