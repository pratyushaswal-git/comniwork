import { NextResponse, type NextRequest } from "next/server";
import { sendEmail } from "@/lib/email";

// Public contact-form endpoint for the marketing site. Validates input,
// rate-limits by IP, then emails the submission to CONTACT_TO_EMAIL via
// Resend (see lib/email.ts). The submitter's address is set as Reply-To
// so the recipient can hit Reply and reach them directly.
//
// Response shape follows the project convention: { data } | { error }.

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "pratyush.aswal@gmail.com";

const PROJECT_TYPES = new Set([
  "new-build",
  "rebuild",
  "retainer",
  "other",
]);
const PROJECT_TYPE_LABELS: Record<string, string> = {
  "new-build": "New build",
  "rebuild": "Rebuild",
  "retainer": "Retainer",
  "other": "Other",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// In-memory rate limit. Good enough for a portfolio site — a single
// serverless instance enforces 5 submissions per IP per 10 minutes; in the
// worst case a request lands on a fresh instance and gets the budget reset,
// which still bounds abuse far below anything painful.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function takeHit(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    hits.set(ip, list);
    return false;
  }
  list.push(now);
  hits.set(ip, list);
  return true;
}

interface Payload {
  name?: unknown;
  email?: unknown;
  company?: unknown;
  projectType?: unknown;
  message?: unknown;
}

export async function POST(req: NextRequest) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : "";
  const projectType =
    typeof body.projectType === "string" ? body.projectType : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 1 || name.length > 100) {
    return NextResponse.json(
      { error: "Please enter your name (under 100 chars)." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (!PROJECT_TYPES.has(projectType)) {
    return NextResponse.json(
      { error: "Please choose a project type." },
      { status: 400 },
    );
  }
  if (message.length < 10) {
    return NextResponse.json(
      { error: "Please add a sentence or two of context." },
      { status: 400 },
    );
  }
  if (message.length > 5000) {
    return NextResponse.json(
      { error: "Please keep your message under 5,000 characters." },
      { status: 400 },
    );
  }
  if (company.length > 200) {
    return NextResponse.json(
      { error: "Company name is too long." },
      { status: 400 },
    );
  }

  // x-forwarded-for is set by Vercel/most reverse proxies. Fall back to
  // "anon" so unknown sources still get rate-limited (as one bucket).
  const ip =
    (req.headers.get("x-forwarded-for") || "")
      .split(",")[0]
      .trim() ||
    req.headers.get("x-real-ip") ||
    "anon";

  if (!takeHit(ip)) {
    return NextResponse.json(
      { error: "Too many requests — please try again in a few minutes." },
      { status: 429 },
    );
  }

  const projectLabel = PROJECT_TYPE_LABELS[projectType] || projectType;
  const subject = `[Comniwork] ${projectLabel} inquiry from ${name}`;
  const text = [
    `New contact-form submission from ${name} <${email}>.`,
    company ? `Company: ${company}` : "Company: (not provided)",
    `Project type: ${projectLabel}`,
    "",
    "Message:",
    message,
  ].join("\n");
  const html = renderHtml({ name, email, company, projectLabel, message });

  const result = await sendEmail({
    to: TO_EMAIL,
    subject,
    text,
    html,
    replyTo: email,
  });

  if (!result.sent) {
    console.error("contact form: sendEmail failed", result.reason);
    return NextResponse.json(
      { error: "We couldn't deliver your message right now. Please try again or email us directly." },
      { status: 500 },
    );
  }

  return NextResponse.json({ data: { ok: true } });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderHtml({
  name,
  email,
  company,
  projectLabel,
  message,
}: {
  name: string;
  email: string;
  company: string;
  projectLabel: string;
  message: string;
}): string {
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");
  return `<!doctype html>
<html><body style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;background:#F8FAFC;padding:24px;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E2E8F0;border-radius:12px;padding:24px;">
    <div style="font-size:12px;color:#64748B;text-transform:uppercase;letter-spacing:.06em;font-weight:600;">Comniwork — Contact form</div>
    <h1 style="font-size:18px;margin:8px 0 16px 0;color:#0F172A;">New ${escapeHtml(projectLabel)} inquiry from ${escapeHtml(name)}</h1>
    <table style="border-collapse:collapse;font-size:14px;color:#0F172A;width:100%;margin-bottom:16px;">
      <tr><td style="padding:6px 0;color:#64748B;width:110px;">Name</td><td style="padding:6px 0;">${escapeHtml(name)}</td></tr>
      <tr><td style="padding:6px 0;color:#64748B;">Email</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(email)}" style="color:#4F46E5;text-decoration:underline;">${escapeHtml(email)}</a></td></tr>
      <tr><td style="padding:6px 0;color:#64748B;">Company</td><td style="padding:6px 0;">${escapeHtml(company || "—")}</td></tr>
      <tr><td style="padding:6px 0;color:#64748B;">Project type</td><td style="padding:6px 0;">${escapeHtml(projectLabel)}</td></tr>
    </table>
    <div style="font-size:12px;color:#64748B;text-transform:uppercase;letter-spacing:.06em;font-weight:600;margin-bottom:6px;">Message</div>
    <blockquote style="margin:0;padding:14px;background:#F1F5F9;border-left:3px solid #4F46E5;border-radius:6px;color:#0F172A;font-size:14px;line-height:1.55;">${safeMessage}</blockquote>
    <p style="margin-top:20px;font-size:12px;color:#94A3B8;">Hit Reply to respond to ${escapeHtml(name)} directly.</p>
  </div>
</body></html>`;
}
