import type { NextRequest } from "next/server";
import { forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { runRecurringScheduler } from "@/lib/data/recurring";

// POST /api/recurring/run
//
// Two ways to authenticate:
//   1. Cron — header `Authorization: Bearer <CRON_SECRET>`. Used by the
//      Vercel cron schedule defined in vercel.json. If CRON_SECRET isn't
//      set in the environment we reject everything (fail-closed).
//   2. Any signed-in workspace member — useful for the "Run now" button
//      in the recurring management view, and so the demo seeded user can
//      exercise it without Vercel.
//
// The scheduler is global and idempotent within a calendar day, so
// allowing any member to trigger it is safe; the worst case is a no-op
// re-run.
export async function POST(req: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    const auth = req.headers.get("authorization") ?? "";
    const cronOk = secret && auth === `Bearer ${secret}`;

    if (!cronOk) {
      const user = await getCurrentUser();
      if (!user) return unauthorized();
      // Any signed-in user is acceptable — no per-workspace gate, since
      // this runs globally. If you want to lock it down further, swap
      // to a single allowed user-id or require an admin role later.
      void user;
    }

    // Optional `now` body parameter — lets the recurring management UI
    // (and tests) ask "what would the scheduler do as of <date>?". Falls
    // back to wall-clock now. The scheduler is idempotent within a
    // calendar day, so this is safe to expose to any signed-in member.
    const body = await req.json().catch(() => null);
    const rawNow =
      body && typeof (body as { now?: unknown }).now === "string"
        ? (body as { now: string }).now
        : null;
    const now = rawNow ? new Date(rawNow) : new Date();
    if (Number.isNaN(now.getTime())) {
      return ok(await runRecurringScheduler());
    }

    const summary = await runRecurringScheduler(now);
    return ok({ ...summary, runAt: now.toISOString() });
  } catch (e) {
    return serverError(e);
  }
}

// GET — used by the Vercel cron schedule. Vercel automatically attaches
// `Authorization: Bearer <CRON_SECRET>` when CRON_SECRET is set in the
// project env. Any other GET is rejected.
export async function GET(req: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    const auth = req.headers.get("authorization") ?? "";
    if (!secret || auth !== `Bearer ${secret}`) return forbidden();
    const summary = await runRecurringScheduler();
    return ok(summary);
  } catch (e) {
    return serverError(e);
  }
}
