import { cache } from "react";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

// Returns the signed-in user's profile row, or null if not authenticated.
// Self-heals: if a Supabase auth user exists without a profile row, one is
// created on the fly.
//
// React's `cache()` memoises this per server request — so a layout + the
// page rendered inside it (both call getCurrentUser) share a single round
// trip to Supabase + Prisma instead of two.
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  let dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser) {
    const email = user.email ?? `${user.id}@comniwork.local`;
    const name =
      (user.user_metadata?.name as string | undefined) ??
      user.email?.split("@")[0] ??
      "User";

    // An orphaned profile may already exist for this email — e.g. the Supabase
    // auth user was deleted and recreated with a NEW id, while the old profile
    // row (keyed by the old id, same unique email) lingered. Reuse that row
    // instead of hitting the unique-email constraint on create. Supabase keeps
    // emails unique in auth.users, so a match here is safe to adopt.
    const orphan = await prisma.user.findUnique({ where: { email } });
    if (orphan) {
      dbUser = orphan;
    } else {
      dbUser = await prisma.user.create({
        data: { id: user.id, email, name },
      });
    }
  }
  return dbUser;
});

// The only access rule in Comniwork: are you a member of this workspace?
export async function isWorkspaceMember(
  userId: string,
  workspaceId: string,
): Promise<boolean> {
  const member = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
  });
  return member !== null;
}

// Convenience access checks for entities nested under a workspace.
export async function canEditBoard(
  userId: string,
  boardId: string,
): Promise<boolean> {
  const b = await prisma.board.findFirst({
    where: {
      id: boardId,
      workspace: { members: { some: { userId } } },
    },
    select: { id: true },
  });
  return b !== null;
}

export async function canEditColumn(
  userId: string,
  columnId: string,
): Promise<boolean> {
  const c = await prisma.column.findFirst({
    where: {
      id: columnId,
      board: { workspace: { members: { some: { userId } } } },
    },
    select: { id: true },
  });
  return c !== null;
}

export async function canEditCard(
  userId: string,
  cardId: string,
): Promise<boolean> {
  const c = await prisma.card.findFirst({
    where: {
      id: cardId,
      column: { board: { workspace: { members: { some: { userId } } } } },
    },
    select: { id: true },
  });
  return c !== null;
}

export async function canEditChecklist(
  userId: string,
  checklistId: string,
): Promise<boolean> {
  const cl = await prisma.checklist.findFirst({
    where: {
      id: checklistId,
      card: {
        column: { board: { workspace: { members: { some: { userId } } } } },
      },
    },
    select: { id: true },
  });
  return cl !== null;
}

// Comments are deletable / editable only by the author (members can
// always READ them as part of card detail). Membership through
// card → … → workspace is verified separately.
export async function canEditComment(
  userId: string,
  commentId: string,
): Promise<boolean> {
  const c = await prisma.comment.findFirst({
    where: { id: commentId, userId },
    select: { id: true },
  });
  return c !== null;
}

// Notes inherit membership through their workspace — any workspace
// member can read AND edit any note (flat-permissions model per
// CLAUDE.md).
export async function canEditNote(
  userId: string,
  noteId: string,
): Promise<boolean> {
  const n = await prisma.note.findFirst({
    where: {
      id: noteId,
      workspace: { members: { some: { userId } } },
    },
    select: { id: true },
  });
  return n !== null;
}

// Attachments inherit membership through their card.
export async function canEditAttachment(
  userId: string,
  attachmentId: string,
): Promise<boolean> {
  const a = await prisma.attachment.findFirst({
    where: {
      id: attachmentId,
      card: {
        column: { board: { workspace: { members: { some: { userId } } } } },
      },
    },
    select: { id: true },
  });
  return a !== null;
}

export async function canEditLabel(
  userId: string,
  labelId: string,
): Promise<boolean> {
  const l = await prisma.label.findFirst({
    where: {
      id: labelId,
      workspace: { members: { some: { userId } } },
    },
    select: { id: true },
  });
  return l !== null;
}

export async function canEditChecklistItem(
  userId: string,
  itemId: string,
): Promise<boolean> {
  const it = await prisma.checklistItem.findFirst({
    where: {
      id: itemId,
      checklist: {
        card: {
          column: { board: { workspace: { members: { some: { userId } } } } },
        },
      },
    },
    select: { id: true },
  });
  return it !== null;
}
