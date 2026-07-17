import type { NextRequest } from "next/server";
import { forbidden, ok, serverError, unauthorized } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { runArchiveSweep } from "@/lib/data/archive";

// POST /api/archive/sweep
//
// Two ways to authenticate, mirroring /api/recurring/run:
//   1. Cron — header `Authorization: Bearer <CRON_SECRET>`. Used by the
//      Vercel cron schedule defined in vercel.json.
//   2. Any signed-in workspace member — so the sweep can be triggered
//      manually (e.g. a "Run now" affordance) without Vercel.
//
// The sweep is global and idempotent (archiving an already-archived card is
// a no-op), so allowing any member to trigger it is safe.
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
      return ok(await runArchiveSweep());
    }

    const summary = await runArchiveSweep(now);
    return ok({ ...summary, runAt: now.toISOString() });
  } catch (e) {
    return serverError(e);
  }
}

// GET — used by the Vercel cron schedule. Vercel automatically attaches
// `Authorization: Bearer <CRON_SECRET>` when CRON_SECRET is set in the
// project env. Any other GET is rejected (fail-closed).
export async function GET(req: NextRequest) {
  try {
    const secret = process.env.CRON_SECRET;
    const auth = req.headers.get("authorization") ?? "";
    if (!secret || auth !== `Bearer ${secret}`) return forbidden();
    const summary = await runArchiveSweep();
    return ok(summary);
  } catch (e) {
    return serverError(e);
  }
}
