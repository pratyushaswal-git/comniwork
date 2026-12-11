# Comniwork

Work management for small teams that have outgrown Trello but don't need Jira: kanban boards, recurring
tasks that create themselves, team notes and a calendar, in one workspace. It was built for a five-person
team running several service businesses, so everyone in a workspace has the same full access and there
are no roles to manage.

**Live:** https://comniwork.vercel.app (click **Try the demo workspace** on the login page; no sign-up needed)

![Comniwork kanban board](public/screenshots/board.png)

---

## Features

- **Workspaces:** create several, invite teammates by email (they accept or decline), switch from the
  sidebar. Members see every board, card and note in a workspace.
- **Kanban boards:** drag cards between columns and reorder the columns themselves (`@dnd-kit`), with
  quick-add, card counts, and filters by assignee, priority, label and due date.
- **Cards:** rich-text description (Tiptap), several assignees, due date, priority, coloured labels,
  checklists with progress, file attachments (Supabase Storage), comments with `@mentions`, and an activity
  log of who changed what.
- **Recurring tasks:** mark any card as recurring (daily, every Monday, weekly, fortnightly, monthly, or the
  1st of the month). A scheduled job creates a fresh copy with the same assignees on the due day. Pause and
  resume, plus a view that lists every recurring card with a **Run now** button.
- **Notes:** per-workspace documents in folders, with pinning and a full rich-text editor.
- **Calendar:** a month view of every card with a due date, coloured by priority, scoped to one board or all.
- **Dashboard:** your tasks across all workspaces, what is overdue, due this week and recently updated.
- **Notifications:** an in-app bell for assignments, mentions, cards due within 24 hours, overdue cards and
  cards moved to Done. Mentions can also send an email (Resend).
- **Mobile:** a bottom tab bar, boards shown one column at a time with next and previous buttons, and a
  floating add button. Light and dark themes.

## How it's built

| | |
|---|---|
| Framework | Next.js 14 (App Router), React 18, TypeScript |
| Database | PostgreSQL on Supabase, accessed through Prisma (17 models, versioned migrations) |
| Auth and files | Supabase Auth (email and password), Supabase Storage for attachments |
| UI | Tailwind CSS, `@dnd-kit` for drag and drop, Tiptap for rich text, `next-themes` |
| Email | Resend, for mention emails and the contact form |
| Hosting | Vercel (Mumbai region), with two Vercel Cron jobs |

Some decisions worth pointing out:

- **Access is enforced in the data layer.** There are no roles, so the one rule that matters is workspace
  membership. Every query in `lib/data/` filters through it (for example
  `column.board.workspace.members.some({ userId })`), so a route handler can't forget the check.
- **The recurring scheduler is safe to run twice.** `/api/recurring/run` is idempotent within a calendar day.
  The cron call must carry `Bearer $CRON_SECRET`, and with no secret set it rejects every cron request
  rather than allowing them. Signed-in members can also trigger it, which is what **Run now** uses.
- **Due-soon and overdue notifications** come from a second daily sweep (`/api/notifications/sweep`), so
  they don't depend on someone opening the app.
- **37 REST route handlers** under `app/api/`, one folder per resource (workspaces, boards, columns, cards,
  checklists, comments, labels, attachments, notes, invites, notifications), with shared helpers in `lib/api.ts`.
- **The pitch deck is generated from the app.** `/pitch-deck` is a printable 14-page A4 route, and
  `npm run pitch:pdf` renders it to PDF with Puppeteer.

## Run it locally

You need Node 20+ and a Supabase project (the free tier is enough).

```bash
npm install
cp .env.example .env.local   # fill in the Supabase connection strings and keys
npm run db:deploy            # apply the Prisma migrations
npm run db:seed              # optional: the demo workspace and demo user
npm run dev                  # http://localhost:3000
```

`.env.example` explains every variable. `CRON_SECRET` and `RESEND_API_KEY` are optional locally: without
them the scheduler still runs from the **Run now** button, and emails are skipped.

## Commands

```bash
npm run dev          # dev server
npm run build        # prisma generate + production build
npm run lint         # ESLint
npm run db:migrate   # create a migration from schema changes
npm run db:studio    # Prisma Studio
npm run pitch:pdf    # render /pitch-deck to public/downloads/comniwork-pitch.pdf
```

## Project layout

```
app/
├── (marketing)/           # landing, features, pricing, FAQ, contact, privacy, terms
├── (auth)/                # login, register
├── (dashboard)/
│   ├── dashboard/         # my tasks across workspaces
│   └── [workspace]/       # boards/[boardId], notes, calendar, recurring, settings
├── api/                   # REST route handlers, one folder per resource
└── pitch-deck/            # printable deck
components/                # kanban, notes, calendar, dashboard, layout, ui
lib/
├── data/                  # all database access, membership-scoped
├── supabase/              # server, browser and admin clients
└── api.ts, auth.ts, email.ts
prisma/                    # schema.prisma, migrations, seed.ts
vercel.json                # region and cron schedule
```

## Author

Built by [Pratyush](https://pratyushbuilds.com/engineering), a software engineer in Hyderabad, India.

## License

© Pratyush. The source is public to read and learn from. It is not licensed for reuse or
redistribution.
