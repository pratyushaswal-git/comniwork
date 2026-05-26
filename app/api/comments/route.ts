import type { NextRequest } from "next/server";
import {
  fail,
  forbidden,
  ok,
  serverError,
  unauthorized,
} from "@/lib/api";
import { canEditCard, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createComment, parseMentions } from "@/lib/data/comments";
import { renderMentionEmail, sendEmail } from "@/lib/email";

// POST /api/comments  { cardId, content }
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    const body = await req.json().catch(() => ({}));
    const cardId = typeof body.cardId === "string" ? body.cardId : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!cardId || !content) return fail("cardId and content are required.");
    const allowed = await canEditCard(user.id, cardId);
    if (!allowed) return forbidden();

    const comment = await createComment({ cardId, userId: user.id, content });

    // ——— @mention notifications ———
    // Resolve members of the comment's workspace so we know whom @ may
    // refer to.
    const card = await prisma.card.findUnique({
      where: { id: cardId },
      select: {
        title: true,
        column: {
          select: {
            board: {
              select: {
                workspace: {
                  select: {
                    slug: true,
                    members: { include: { user: true } },
                  },
                },
                id: true,
              },
            },
          },
        },
      },
    });
    if (card) {
      const members = card.column.board.workspace.members.map((m) => ({
        id: m.user.id,
        name: m.user.name,
      }));
      const mentionedIds = parseMentions(content, members).filter(
        (id) => id !== user.id, // don't notify yourself
      );
      if (mentionedIds.length > 0) {
        const slug = card.column.board.workspace.slug;
        const boardId = card.column.board.id;
        const linkTo = `/${slug}/boards/${boardId}?card=${cardId}`;
        await prisma.notification.createMany({
          data: mentionedIds.map((uid) => ({
            type: "MENTIONED",
            message: `${user.name} mentioned you on "${card.title}"`,
            userId: uid,
            linkTo,
          })),
        });

        // Best-effort outbound email (no-ops if RESEND_API_KEY isn't set).
        const appBase =
          process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
        const recipientRows = await prisma.user.findMany({
          where: { id: { in: mentionedIds } },
          select: { id: true, email: true, name: true },
        });
        for (const r of recipientRows) {
          if (!r.email) continue;
          const { subject, html, text } = renderMentionEmail({
            to: r.email,
            recipientName: r.name,
            authorName: user.name,
            cardTitle: card.title,
            excerpt: content,
            appUrl: `${appBase}${linkTo}`,
          });
          void sendEmail({ to: r.email, subject, html, text });
        }
      }
    }

    return ok(comment);
  } catch (e) {
    return serverError(e);
  }
}
