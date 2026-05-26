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

// Full-text search via the generated `search_vector` tsvector column
// (migration 20260527090000_note_search_vector). Falls back to ILIKE on
// raw substrings so partial-token queries like "Acm" still match before
// the user finishes typing "Acme" — `to_tsquery` only matches whole
// lexemes otherwise.
//
// We use `websearch_to_tsquery` so user input is safe (quoted phrases,
// OR, leading `-` for exclusion all just work). Results are ordered by
// rank then `isPinned` then `updatedAt`.
interface NoteRowRaw {
  id: string;
  title: string;
  content: string | null;
  folder: string | null;
  isPinned: boolean;
  workspaceId: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  authorIdJoin: string;
  authorName: string;
  authorEmail: string;
}

export async function searchNotes(
  workspaceId: string,
  q: string,
): Promise<NoteRow[]> {
  const needle = q.trim();
  if (!needle) return getNotesByWorkspace(workspaceId);
  const wildcard = `%${needle}%`;
  const rows = await prisma.$queryRaw<NoteRowRaw[]>`
    SELECT n.id, n.title, n.content, n.folder, n."isPinned",
           n."workspaceId", n."authorId", n."createdAt", n."updatedAt",
           u.id AS "authorIdJoin",
           u.name AS "authorName",
           u.email AS "authorEmail"
      FROM "Note" n
      JOIN "User" u ON u.id = n."authorId"
     WHERE n."workspaceId" = ${workspaceId}
       AND (
            n.search_vector @@ websearch_to_tsquery('english', ${needle})
         OR n.title ILIKE ${wildcard}
         OR n.content ILIKE ${wildcard}
       )
     ORDER BY ts_rank(
                n.search_vector,
                websearch_to_tsquery('english', ${needle})
              ) DESC,
              n."isPinned" DESC,
              n."updatedAt" DESC
     LIMIT 50;
  `;
  return rows.map((r) =>
    shape({
      id: r.id,
      title: r.title,
      content: r.content,
      folder: r.folder,
      isPinned: r.isPinned,
      workspaceId: r.workspaceId,
      authorId: r.authorId,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      author: {
        id: r.authorIdJoin,
        name: r.authorName,
        email: r.authorEmail,
      },
    }),
  );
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
