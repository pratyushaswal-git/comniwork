// Tiny outbound email shim. Uses the Resend REST API when
// `RESEND_API_KEY` + `EMAIL_FROM` are both configured; otherwise
// returns `{ sent: false, reason: "email not configured" }` silently
// so callers can fire-and-forget without flooding logs.
//
// Set in `.env.local`:
//   RESEND_API_KEY=re_...
//   EMAIL_FROM="Comniwork <notifications@yourdomain.com>"
//
// Real Resend errors (HTTP non-2xx) and unexpected exceptions are
// still surfaced via console.error so production monitoring can pick
// them up.

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
  // When set, replies in the recipient's mail client are addressed here
  // (used by the marketing contact form so replies go straight back to
  // the person who filled it in, not to the EMAIL_FROM mailbox).
  replyTo?: string;
}

export interface SendEmailResult {
  sent: boolean;
  reason?: string;
  id?: string;
}

export async function sendEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    return { sent: false, reason: "email not configured" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("sendEmail Resend error", res.status, body);
      return { sent: false, reason: `resend ${res.status}` };
    }
    const json = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, id: json.id };
  } catch (e) {
    console.error("sendEmail threw", e);
    return { sent: false, reason: "exception" };
  }
}

interface MentionEmailOpts {
  to: string;
  recipientName: string;
  authorName: string;
  cardTitle: string;
  excerpt: string;
  appUrl: string; // absolute link to the card
}

export function renderMentionEmail(opts: MentionEmailOpts) {
  const safeExcerpt = escapeHtml(opts.excerpt);
  const safeTitle = escapeHtml(opts.cardTitle);
  const subject = `${opts.authorName} mentioned you on "${opts.cardTitle}"`;
  const html = `
<!doctype html>
<html><body style="font-family: -apple-system, Segoe UI, Helvetica, Arial, sans-serif; background:#F8FAFC; padding:24px;">
  <div style="max-width:520px; margin:0 auto; background:#fff; border:1px solid #E2E8F0; border-radius:12px; padding:24px;">
    <div style="font-size:12px; color:#64748B; text-transform:uppercase; letter-spacing:.06em; font-weight:600;">Comniwork</div>
    <h1 style="font-size:18px; margin:8px 0 12px 0; color:#0F172A;">${escapeHtml(opts.authorName)} mentioned you</h1>
    <p style="margin:0 0 12px 0; color:#475569; font-size:14px;">On the card <strong style="color:#0F172A;">${safeTitle}</strong>:</p>
    <blockquote style="margin:0 0 20px 0; padding:12px 14px; background:#F1F5F9; border-left:3px solid #4F46E5; border-radius:6px; color:#0F172A; font-size:14px;">${safeExcerpt}</blockquote>
    <a href="${opts.appUrl}" style="display:inline-block; background:#4F46E5; color:#fff; padding:10px 16px; border-radius:8px; text-decoration:none; font-size:14px; font-weight:600;">Open card</a>
    <p style="margin-top:24px; font-size:12px; color:#94A3B8;">You're receiving this because you're a member of the workspace. Reply to this email to talk to ${escapeHtml(opts.authorName)} directly.</p>
  </div>
</body></html>`;
  const text = `${opts.authorName} mentioned you on "${opts.cardTitle}":\n\n${opts.excerpt}\n\nOpen: ${opts.appUrl}`;
  return { subject, html, text };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
