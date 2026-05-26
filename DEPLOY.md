# Deploying Comniwork to Vercel

This guide walks through a clean, end-to-end production deploy from the
GitHub repo. Total time ≈ 15 minutes if your Supabase project is already
set up.

---

## 0. Prerequisites

- The repo lives on GitHub (this repo: `pratyushaswal-git/comniwork`).
- The Supabase project is provisioned and the `prisma migrate dev` history
  has been applied to that DB. (Locally we ran migrations against the
  same Supabase project, so this is already true if you've been running
  `npm run db:migrate`.)
- The Supabase **Storage** feature is enabled (it is by default — no
  action needed, the app's first attachment upload creates the
  `card-attachments` bucket automatically).

---

## 1. Create the Vercel project

1. Log in to https://vercel.com.
2. **Add New… → Project**.
3. **Import Git Repository** → pick `pratyushaswal-git/comniwork`.
   (Authorise the Vercel GitHub app first if prompted.)
4. **Framework Preset**: Next.js (auto-detected).
5. **Root Directory**: leave at the repo root.
6. **Build Command**: leave default (`next build`).
7. **Output Directory**: leave default.
8. Do NOT click **Deploy** yet — set environment variables first
   (next step).

---

## 2. Set environment variables

Open **Settings → Environment Variables** and add each of the following
to **Production** (and **Preview** if you want PR previews to work
against the same DB — usually fine for solo / small-team dev).

Copy values from your local `.env.local`:

| Key | Source |
|---|---|
| `DATABASE_URL` | Supabase **Connect → Prisma** "Transaction pooler" string (port 6543, has `?pgbouncer=true`) |
| `DIRECT_URL` | Supabase **Connect → Prisma** "Direct connection" string (port 5432) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase **Settings → API** → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase **Settings → API** → `anon` `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **Settings → API** → `service_role` `secret` key |
| `NEXT_PUBLIC_APP_URL` | Set to the Vercel deployment URL once known (e.g. `https://comniwork.vercel.app`). You can leave it empty initially and update after the first deploy. |
| `CRON_SECRET` | Generate a strong random string. macOS/Linux: `openssl rand -hex 32`. Windows PowerShell: `[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")`. This authenticates the daily scheduled run that auto-creates recurring cards. |

> **Security:** `SUPABASE_SERVICE_ROLE_KEY` and `CRON_SECRET` must be
> Secrets (Vercel treats them as such by default — never expose them in
> a `NEXT_PUBLIC_` variable).

Click **Save** for each.

---

## 3. First deploy

Back on the project page, click **Deploy**.

The first build will:
- Install dependencies (`npm install`).
- Run `prisma generate` (via `postinstall` from `@prisma/client`).
- Run `next build`.

The deploy will fail if any required env var is missing — re-check
step 2.

When it succeeds you'll get a `https://comniwork-*.vercel.app` URL.

---

## 4. Confirm the cron is wired

`vercel.json` declares:

```json
{
  "crons": [
    { "path": "/api/recurring/run", "schedule": "0 6 * * *" }
  ]
}
```

Vercel reads this at deploy time. Open **Settings → Cron Jobs** in the
project and confirm a job named `/api/recurring/run` shows up with
schedule `0 6 * * *` (daily 06:00 UTC).

Vercel attaches `Authorization: Bearer <CRON_SECRET>` automatically when
calling the path. Our route handler (`app/api/recurring/run/route.ts`)
validates the bearer and runs the scheduler.

You can hit **Run** in the Vercel UI to fire the job on demand — the
response should be JSON like:

```json
{ "data": { "evaluated": 2, "spawned": 0, "spawnedIds": [] }, "error": null }
```

---

## 5. Supabase Auth → Site URL

In Supabase **Authentication → URL Configuration**:

1. Set **Site URL** to your Vercel URL (e.g. `https://comniwork.vercel.app`).
2. Add the same URL to **Redirect URLs**.

This is what makes magic-link / password-reset emails point back at
your live site instead of `localhost:3000`.

---

## 6. Smoke test

1. Open the deployed URL in an incognito window.
2. Click **Try the demo workspace** on `/login` (the demo user
   `demo@comniwork.app` was created by `npm run db:seed` against the
   same Supabase project).
3. You should land on `/dashboard` with seeded cards visible.
4. Open a card → upload a file in the right-panel **Attachments** row.
   On first upload the server-side `ensureAttachmentBucket()` creates
   the `card-attachments` bucket in Supabase Storage automatically.
5. Open the bell drop-down to confirm the chrome renders (still mock
   notifications — wiring deferred).
6. Visit `/spark-agency/recurring` → click **Run scheduler now**. The
   button POSTs through `/api/recurring/run` and reports
   evaluated/spawned counts.

---

## 7. Custom domain (optional)

In **Settings → Domains** add your custom domain and follow Vercel's
DNS instructions. Update `NEXT_PUBLIC_APP_URL` and the Supabase Auth
Site URL to match.

---

## 8. Subsequent deploys

Every push to `main` deploys to production automatically. PR branches
get preview deploys at unique URLs (using the same env vars unless you
override Preview-only vars in step 2).

To roll back, click any previous deploy in **Deployments → ⋯ → Promote
to Production**.

---

## Troubleshooting

- **Build fails on Prisma**: ensure `DATABASE_URL` and `DIRECT_URL`
  use the *pooler* / *direct* connections respectively, with the
  password percent-encoded if it contains special characters.
- **`/api/recurring/run` returns 403 from the Vercel cron UI**: the
  bearer didn't match. Re-save `CRON_SECRET` and **Redeploy** — env
  vars only apply to deploys that started after they were set.
- **Attachment uploads fail with bucket errors**: confirm
  `SUPABASE_SERVICE_ROLE_KEY` is set (service-role is required to
  create the bucket). After the first successful upload the bucket
  persists.
- **Hydration warnings in dev** about `aria-describedby` from dnd-kit:
  expected, dev-only — production builds are silent. The kanban
  mount-gates dnd-kit on the client for exactly this reason.
