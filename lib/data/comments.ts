import { prisma } from "@/lib/prisma";

export async function createComment(opts: {
  cardId: string;
  userId: string;
  content: string;
}) {
  return prisma.comment.create({
    data: {
      cardId: opts.cardId,
      userId: opts.userId,
      content: opts.content,
    },
  });
}

export async function updateComment(id: string, content: string) {
  return prisma.comment.update({ where: { id }, data: { content } });
}

export async function deleteComment(id: string) {
  return prisma.comment.delete({ where: { id } });
}

// Parse @Name mentions out of a free-text comment. Names are matched
// case-insensitively against the provided member list — the longest
// matching prefix wins so "@Alex Kim" beats "@Alex".
export interface MentionableMember {
  id: string;
  name: string;
}

export function parseMentions(
  text: string,
  members: MentionableMember[],
): string[] {
  const sorted = [...members].sort((a, b) => b.name.length - a.name.length);
  const hits: string[] = [];
  const seen = new Set<string>();
  // Walk through "@" markers in the text.
  const re = /@([A-Za-z][A-Za-z0-9 _.-]{0,40})/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const after = m[1].toLowerCase();
    const match = sorted.find((mem) =>
      after.startsWith(mem.name.toLowerCase()),
    );
    if (match && !seen.has(match.id)) {
      seen.add(match.id);
      hits.push(match.id);
    }
  }
  return hits;
}
