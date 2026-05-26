import { prisma } from "@/lib/prisma";
import { toUserLite, type UserLite } from "./view-models";

export interface NoteRow {
  id: string;
  title: string;
  content: string | null; // Tiptap JSON as a string
  folder: string | null;
  isPinned: boolean;
  workspaceId: string;
  authorId: string;
  author: UserLite;
  createdAt: string;
  updatedAt: string;
}

function shape(row: {
  id: string;
  title: string;
  content: string | null;
  folder: string | null;
  isPinned: boolean;
  workspaceId: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  author: { id: string; name: string; email: string };
}): NoteRow {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    folder: row.folder,
    isPinned: row.isPinned,
    workspaceId: row.workspaceId,
    authorId: row.authorId,
    author: toUserLite(row.author),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// All notes in a workspace, pinned-first then most-recently-updated.
export async function getNotesByWorkspace(
  workspaceId: string,
): Promise<NoteRow[]> {
  const rows = await prisma.note.findMany({
    where: { workspaceId },
    include: { author: true },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
  });
  return rows.map(shape);
}

export async function getNote(id: string): Promise<NoteRow | null> {
  const row = await prisma.note.findUnique({
    where: { id },
    include: { author: true },
  });
  return row ? shape(row) : null;
}

export async function createNote(opts: {
  workspaceId: string;
  authorId: string;
  title?: string;
  content?: string | null;
  folder?: string | null;
}): Promise<NoteRow> {
  const row = await prisma.note.create({
    data: {
      workspaceId: opts.workspaceId,
      authorId: opts.authorId,
      title: opts.title ?? "Untitled note",
      content: opts.content ?? null,
      folder: opts.folder ?? null,
    },
    include: { author: true },
  });
  return shape(row);
}

export interface NoteUpdate {
  title?: string;
  content?: string | null;
  folder?: string | null;
  isPinned?: boolean;
}

export async function updateNote(
  id: string,
  opts: NoteUpdate,
): Promise<NoteRow> {
  const row = await prisma.note.update({
    where: { id },
    data: opts,
    include: { author: true },
  });
  return shape(row);
}

export async function deleteNote(id: string) {
  return prisma.note.delete({ where: { id } });
}

// Postgres ILIKE on title + content. Good enough for MVP; revisit with a
// tsvector + GIN index if/when search lags on real volume.
export async function searchNotes(
  workspaceId: string,
  q: string,
): Promise<NoteRow[]> {
  const needle = q.trim();
  if (!needle) return getNotesByWorkspace(workspaceId);
  const rows = await prisma.note.findMany({
    where: {
      workspaceId,
      OR: [
        { title: { contains: needle, mode: "insensitive" } },
        { content: { contains: needle, mode: "insensitive" } },
      ],
    },
    include: { author: true },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
  });
  return rows.map(shape);
}

// Bulk move every note in a folder to a new folder (or to null =
// "Uncategorized"). Used by folder rename / delete in the UI.
export async function moveFolder(
  workspaceId: string,
  from: string | null,
  to: string | null,
) {
  return prisma.note.updateMany({
    where: { workspaceId, folder: from },
    data: { folder: to },
  });
}
