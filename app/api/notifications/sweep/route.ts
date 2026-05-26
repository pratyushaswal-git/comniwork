import type { NextRequest } from "next/server";
import { forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { runDueDateNotifier } from "@/lib/data/notifications";

// POST /api/notifications/sweep
//
// Fans out DUE_SOON / OVERDUE notifications. Same dual-auth pattern as
// /api/recurring/run — accepts a Vercel cron bearer token, or any
// signed-in member (the sweep is idempotent within a calendar day,
// so re-runs are safe).
export async function POST(req: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    const auth = req.headers.get("authorization") ?? "";
    const cronOk = secret && auth === `Bearer ${secret}`;
    if (!cronOk) {
      const user = await getCurrentUser();
      if (!user) return unauthorized();
      void user;
    }
    const body = await req.json().catch(() => null);
    const rawNow =
      body && typeof (body as { now?: unknown }).now === "string"
        ? (body as { now: string }).now
        : null;
    const now = rawNow ? new Date(rawNow) : new Date();
    if (Number.isNaN(now.getTime())) {
      return ok(await runDueDateNotifier());
    }
    const summary = await runDueDateNotifier(now);
    return ok({ ...summary, runAt: now.toISOString() });
  } catch (e) {
    return serverError(e);
  }
}

// GET — used by the Vercel cron schedule. Vercel auto-attaches
// Authorization: Bearer <CRON_SECRET> when CRON_SECRET is set in the
// project env.
export async function GET(req: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    const auth = req.headers.get("authorization") ?? "";
    if (!secret || auth !== `Bearer ${secret}`) return forbidden();
    const summary = await runDueDateNotifier();
    return ok(summary);
  } catch (e) {
    return serverError(e);
  }
}
