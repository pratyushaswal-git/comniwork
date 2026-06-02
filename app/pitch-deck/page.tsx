import { I } from "@/components/icons";
import "./pitch-deck.css";

export const metadata = {
  title: "Comniwork — Product Pitch Deck",
  description:
    "Work management for small teams that actually ships. Kanban boards, recurring tasks, notes, calendar, notifications — one tool.",
  robots: { index: false, follow: false },
};

const CONTACT = {
  email: "pratyush.aswal@gmail.com",
  website: "https://pratyush-software-portfolio.vercel.app/",
  linkedin: "https://www.linkedin.com/in/pratyush-aswal/",
  x: "https://x.com/PratyTech",
};

function Brand() {
  return (
    <span className="pitch-chrome-brand">
      <span className="mark" />
      Comniwork
    </span>
  );
}

function PageChrome({
  section,
  page,
  total,
}: {
  section: string;
  page: number;
  total: number;
}) {
  return (
    <>
      <div className="pitch-chrome-top">
        <Brand />
        <span>{section}</span>
      </div>
      <div className="pitch-chrome-bottom">
        <span>Pitch deck · {CONTACT.email}</span>
        <span>
          {String(page).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
    </>
  );
}

const TOTAL = 14;

export default function PitchDeckPage() {
  return (
    <main className="pitch-root">
      {/* ───────── 1 · Cover ───────── */}
      <section className="pdf-page pitch-cover relative">
        <div className="pitch-cover-grid absolute inset-0" />
        <div className="relative h-full" style={{ padding: "22mm 18mm" }}>
          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-2"
              style={{ color: "#fff" }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: 18,
                  height: 18,
                  borderRadius: 6,
                  background: "#fff",
                }}
              />
              <span style={{ fontWeight: 800, letterSpacing: "-0.01em" }}>
                Comniwork
              </span>
            </span>
            <span
              className="pitch-eyebrow pitch-eyebrow-light"
              style={{ fontSize: 10 }}
            >
              Product pitch · 2026
            </span>
          </div>

          <div style={{ marginTop: "55mm" }}>
            <div className="pitch-eyebrow pitch-eyebrow-light">
              Work management, simplified
            </div>
            <h1
              style={{
                fontSize: 64,
                lineHeight: 1.02,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                marginTop: 18,
                color: "#fff",
              }}
            >
              Software that ships.
              <br />
              Software that&apos;s used.
            </h1>
            <p
              style={{
                fontSize: 17,
                lineHeight: 1.5,
                color: "rgba(255,255,255,0.85)",
                marginTop: 18,
                maxWidth: "140mm",
              }}
            >
              Comniwork is a work management app for small teams. Kanban
              boards, recurring tasks, notes, calendar, and notifications —
              designed, built, and operated as one product.
            </p>

            <div style={{ marginTop: 28, display: "flex", gap: 10 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#fff",
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.25)",
                  padding: "6px 12px",
                  borderRadius: 999,
                }}
              >
                Built for teams of 3–15
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#fff",
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.25)",
                  padding: "6px 12px",
                  borderRadius: 999,
                }}
              >
                Web · iOS · Android (PWA)
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#fff",
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.25)",
                  padding: "6px 12px",
                  borderRadius: 999,
                }}
              >
                Dark mode native
              </span>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: "18mm",
              right: "18mm",
              bottom: "18mm",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              color: "rgba(255,255,255,0.85)",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.6)",
                }}
              >
                Prepared by
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>
                Pratyush Aswal
              </div>
              <div
                style={{ fontSize: 12, color: "rgba(255,255,255,0.75)" }}
              >
                {CONTACT.email}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.6)",
                }}
              >
                For
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>
                Forward-thinking teams
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 2 · What is Comniwork ───────── */}
      <section className="pdf-page">
        <PageChrome section="01 · Overview" page={2} total={TOTAL} />
        <div className="pitch-content">
          <div className="pitch-eyebrow">What is Comniwork?</div>
          <h2 className="pitch-h1" style={{ marginTop: 8 }}>
            One place for the work your team actually does.
          </h2>
          <p className="pitch-lede" style={{ marginTop: 14, maxWidth: 540 }}>
            Most small teams juggle five tools to run a single project —
            a board here, a doc there, a calendar somewhere else, a Slack
            DM for the recurring stuff. Comniwork is the opposite: one app
            where boards, recurring tasks, notes, calendar, and
            notifications live together and stay in sync.
          </p>

          <div
            style={{
              marginTop: 28,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            <div className="pitch-card pitch-card-tinted">
              <div className="pitch-pill">The problem</div>
              <p
                className="pitch-body"
                style={{ marginTop: 10, color: "#1e293b" }}
              >
                Tool sprawl. Half the team lives in Trello, half in Notion,
                recurring work gets re-typed every Monday, and nobody
                knows what&apos;s actually due today.
              </p>
            </div>
            <div className="pitch-card pitch-card-tinted">
              <div
                className="pitch-pill"
                style={{
                  background: "rgba(16,185,129,0.1)",
                  color: "#047857",
                }}
              >
                The fix
              </div>
              <p
                className="pitch-body"
                style={{ marginTop: 10, color: "#1e293b" }}
              >
                One workspace. Flat permissions. Recurring tasks that
                actually recur. Notes that link to cards. A dashboard
                that knows what&apos;s yours and what&apos;s overdue.
              </p>
            </div>
          </div>

          <div className="pitch-eyebrow" style={{ marginTop: 32 }}>
            What&apos;s inside
          </div>
          <div
            style={{
              marginTop: 14,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            <div className="pitch-tick">
              <span className="bullet">
                <I.Board size={14} />
              </span>
              <div>
                <div className="title">Kanban boards</div>
                <p className="body">
                  Drag-and-drop boards with real-time sync. Custom columns,
                  filters, and search per board.
                </p>
              </div>
            </div>
            <div className="pitch-tick">
              <span className="bullet">
                <I.Repeat size={14} />
              </span>
              <div>
                <div className="title">Recurring tasks</div>
                <p className="body">
                  Daily, weekly, monthly, or every-Monday rules. Fresh
                  cards auto-create, fully assigned, on the right date.
                </p>
              </div>
            </div>
            <div className="pitch-tick">
              <span className="bullet">
                <I.Notes size={14} />
              </span>
              <div>
                <div className="title">Notes & docs</div>
                <p className="body">
                  Rich-text Tiptap editor with folders, pinning, and
                  links back to boards and cards.
                </p>
              </div>
            </div>
            <div className="pitch-tick">
              <span className="bullet">
                <I.Calendar size={14} />
              </span>
              <div>
                <div className="title">Calendar</div>
                <p className="body">
                  Month view of every due date across every board, with
                  priority colors and overdue highlighting.
                </p>
              </div>
            </div>
            <div className="pitch-tick">
              <span className="bullet">
                <I.Bell size={14} />
              </span>
              <div>
                <div className="title">Notifications</div>
                <p className="body">
                  Assigned, mentioned, due-soon, overdue, moved-to-done.
                  Click straight to the card.
                </p>
              </div>
            </div>
            <div className="pitch-tick">
              <span className="bullet">
                <I.Home size={14} />
              </span>
              <div>
                <div className="title">Personal dashboard</div>
                <p className="body">
                  My tasks across every workspace, with stats and an
                  overdue/due-this-week split.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 3 · Kanban ───────── */}
      <FeaturePage
        page={3}
        section="02 · Kanban boards"
        eyebrow="Boards"
        title="Drag-and-drop kanban that keeps the team in sync."
        lede="A board per project. Columns you control. Cards that move with a drag and stay in sync for everyone, instantly."
        img="/screenshots/board.png"
        bullets={[
          "Custom columns & colors per board",
          "Drag cards across columns; drag columns to reorder",
          "Real-time updates — no refresh needed",
          "Filter by assignee, priority, label, due date",
          "Search inside a board",
          "Quick-add cards from the column footer",
        ]}
      />

      {/* ───────── 4 · Cards & collaboration ───────── */}
      <FeaturePage
        page={4}
        section="03 · Cards & collaboration"
        eyebrow="Cards"
        title="Every detail on the card. Nothing buried."
        lede="Open a card and see the whole story: who&apos;s on it, what&apos;s left, what changed, what people said."
        img="/screenshots/card-modal.png"
        bullets={[
          "Multiple assignees from the workspace",
          "Priority: low · medium · high · urgent",
          "Custom labels per workspace",
          "Checklists with live progress",
          "File attachments via Supabase Storage",
          "Comments with @mentions",
          "Activity log — who did what, when",
          "Tiptap rich-text description",
        ]}
      />

      {/* ───────── 5 · Recurring (the star feature) ───────── */}
      <FeaturePage
        page={5}
        section="04 · Recurring tasks"
        eyebrow="Top-priority feature"
        title="Recurring tasks that actually recur."
        lede="Stop re-typing Monday's checklist every Monday. Mark a card recurring once and Comniwork creates the next copy at the right time — fully assigned, ready to go."
        img="/screenshots/recurring.png"
        bullets={[
          "Daily · Weekly · Bi-weekly · Monthly",
          "Every-Monday (or any weekday)",
          "1st-of-the-month rule",
          "Auto-creates with the same assignees",
          "🔁 badge on every recurring card",
          "Pause / resume without deleting the template",
          "Dedicated 'Recurring' management view",
          "Default target column: To Do",
        ]}
      />

      {/* ───────── 6 · Notes & docs ───────── */}
      <FeaturePage
        page={6}
        section="05 · Notes & docs"
        eyebrow="Documentation"
        title="The team wiki, right next to the boards."
        lede="A rich-text notes module per workspace. Organize in folders, pin the important stuff to the top, and link notes to the cards they describe."
        img="/screenshots/notes.png"
        bullets={[
          "Tiptap editor: headings, lists, tables, code",
          "Folder organization per workspace",
          "Pin notes to the top",
          "Link a note to a board or a card",
          "Author + last-edited timestamps",
          "Mobile-optimized editor",
        ]}
      />

      {/* ───────── 7 · Calendar ───────── */}
      <FeaturePage
        page={7}
        section="06 · Calendar"
        eyebrow="Planning"
        title="Every due date, one calendar."
        lede="A month view of every card with a due date, across every board in the workspace. Priority-colored, overdue-highlighted, click-to-add."
        img="/screenshots/calendar.png"
        bullets={[
          "Month view across all boards",
          "Color coded by priority",
          "Click any date to add a card",
          "Side panel: cards on the selected day",
          "Today is highlighted",
          "Overdue cards rendered in rose",
        ]}
      />

      {/* ───────── 8 · Notifications ───────── */}
      <FeaturePage
        page={8}
        section="07 · Notifications"
        eyebrow="Stay in the loop"
        title="The right ping, at the right time."
        lede="An in-app notification center that surfaces only what affects you — and a one-click jump straight to the card that needs you."
        img="/screenshots/notifications.png"
        bullets={[
          "Assigned to a card",
          "Mentioned in a comment",
          "Card due within 24 hours",
          "Card now overdue",
          "Your card moved to Done",
          "Unread badge in the top bar",
          "Mark one or all as read",
          "Each notification deep-links to its card",
        ]}
      />

      {/* ───────── 9 · Dashboard ───────── */}
      <section className="pdf-page">
        <PageChrome section="08 · Personal dashboard" page={9} total={TOTAL} />
        <div className="pitch-content">
          <div className="pitch-eyebrow">Dashboard</div>
          <h2 className="pitch-h2" style={{ marginTop: 8 }}>
            A home screen that knows what&apos;s yours.
          </h2>
          <p className="pitch-lede" style={{ marginTop: 12, maxWidth: 540 }}>
            Comniwork greets every user with their own dashboard — tasks
            across every workspace they belong to, stats for the week,
            and a clean split between what&apos;s overdue, what&apos;s due
            soon, and what just moved.
          </p>

          <div
            style={{
              marginTop: 18,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            <figure style={{ margin: 0 }}>
              <img
                src="/screenshots/dashboard-light.png"
                alt="Dashboard light mode"
                className="pitch-shot"
              />
              <figcaption
                style={{
                  fontSize: 10,
                  color: "#94a3b8",
                  marginTop: 6,
                  textAlign: "center",
                }}
              >
                Light mode
              </figcaption>
            </figure>
            <figure style={{ margin: 0 }}>
              <img
                src="/screenshots/dashboard-dark.png"
                alt="Dashboard dark mode"
                className="pitch-shot"
              />
              <figcaption
                style={{
                  fontSize: 10,
                  color: "#94a3b8",
                  marginTop: 6,
                  textAlign: "center",
                }}
              >
                Dark mode
              </figcaption>
            </figure>
          </div>

          <ul className="pitch-feature-bullets" style={{ marginTop: 20 }}>
            <li>
              <span className="dot" />
              Greeting that adapts to the time of day
            </li>
            <li>
              <span className="dot" />
              Stats: total, due today, overdue, completed this week
            </li>
            <li>
              <span className="dot" />
              My tasks — across every workspace
            </li>
            <li>
              <span className="dot" />
              Overdue section in rose, hard to ignore
            </li>
            <li>
              <span className="dot" />
              Due-this-week and recently-updated rails
            </li>
            <li>
              <span className="dot" />
              Dark mode is native, not retrofitted
            </li>
          </ul>
        </div>
      </section>

      {/* ───────── 10 · Mobile ───────── */}
      <section className="pdf-page">
        <PageChrome section="09 · Mobile" page={10} total={TOTAL} />
        <div className="pitch-content">
          <div className="pitch-eyebrow">Anywhere</div>
          <h2 className="pitch-h2" style={{ marginTop: 8 }}>
            A full mobile experience — no app install.
          </h2>
          <p className="pitch-lede" style={{ marginTop: 12, maxWidth: 540 }}>
            Comniwork is a PWA. Add it to the home screen on iOS or Android
            and you get a fast, full-screen app with bottom navigation,
            swipeable kanban columns, and a floating + button for quick
            card capture.
          </p>

          <div
            style={{
              marginTop: 22,
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
              alignItems: "start",
            }}
          >
            <div>
              <div className="pitch-phone">
                <img
                  src="/screenshots/mobile-dashboard.png"
                  alt="Mobile dashboard"
                />
              </div>
              <div
                style={{
                  textAlign: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#0f172a",
                  marginTop: 8,
                }}
              >
                Dashboard
              </div>
            </div>
            <div>
              <div className="pitch-phone">
                <img
                  src="/screenshots/mobile-board.png"
                  alt="Mobile board"
                />
              </div>
              <div
                style={{
                  textAlign: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#0f172a",
                  marginTop: 8,
                }}
              >
                Board (swipe columns)
              </div>
            </div>
            <div>
              <div className="pitch-phone">
                <img
                  src="/screenshots/mobile-notes.png"
                  alt="Mobile notes"
                />
              </div>
              <div
                style={{
                  textAlign: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#0f172a",
                  marginTop: 8,
                }}
              >
                Notes
              </div>
            </div>
          </div>

          <ul className="pitch-feature-bullets" style={{ marginTop: 18 }}>
            <li>
              <span className="dot" />
              Bottom nav: Dashboard · Boards · Notes · Notifications · Profile
            </li>
            <li>
              <span className="dot" />
              One column visible at a time, swipe to the next
            </li>
            <li>
              <span className="dot" />
              Floating action button for quick card capture
            </li>
            <li>
              <span className="dot" />
              Large tap targets — built mobile-first
            </li>
          </ul>
        </div>
      </section>

      {/* ───────── 11 · Why Comniwork ───────── */}
      <section className="pdf-page">
        <PageChrome
          section="10 · Why Comniwork"
          page={11}
          total={TOTAL}
        />
        <div className="pitch-content">
          <div className="pitch-eyebrow">Why Comniwork</div>
          <h2 className="pitch-h2" style={{ marginTop: 8 }}>
            Designed for small teams. On purpose.
          </h2>
          <p className="pitch-lede" style={{ marginTop: 12, maxWidth: 540 }}>
            Comniwork isn&apos;t a generalist tool with 200 toggles for
            enterprise. It&apos;s a focused product for the way 5-person
            teams actually work.
          </p>

          <div className="pitch-reasons" style={{ marginTop: 22 }}>
            <div className="pitch-reason">
              <div className="num">01 / Flat permissions</div>
              <div className="title">No roles, no permission matrix.</div>
              <p className="body">
                Every member of a workspace can do everything. No admin
                bottlenecks, no &quot;can you make me an editor&quot;,
                no role audits. Membership = full access.
              </p>
            </div>
            <div className="pitch-reason">
              <div className="num">02 / Built for shipping</div>
              <div className="title">Boring, proven stack. Owned by you.</div>
              <p className="body">
                Next.js, TypeScript, Postgres, Prisma, Supabase, Vercel.
                Code lives in your GitHub org from day one — no
                lock-in, no proprietary runtime.
              </p>
            </div>
            <div className="pitch-reason">
              <div className="num">03 / Recurring as a first-class feature</div>
              <div className="title">The weekly grind, on autopilot.</div>
              <p className="body">
                Comniwork was designed around recurring work. Templates
                fire on schedule, with the right assignees, in the
                right column — every time.
              </p>
            </div>
            <div className="pitch-reason">
              <div className="num">04 / Mobile + dark mode, native</div>
              <div className="title">Looks right on day one.</div>
              <p className="body">
                Responsive from the first commit. Dark mode is a
                theme-aware ramp, not a retrofit. The PWA installs in
                one tap, no app-store dance.
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              border: "1px dashed #c7d2fe",
              borderRadius: 12,
              padding: "14px 16px",
              background: "#eef2ff",
            }}
          >
            <div
              className="pitch-eyebrow"
              style={{ color: "#4338ca" }}
            >
              Priority palette, applied throughout
            </div>
            <div className="pitch-pri">
              <div
                className="pitch-pri-chip"
                style={{ background: "#94a3b8" }}
              >
                LOW
              </div>
              <div
                className="pitch-pri-chip"
                style={{ background: "#3b82f6" }}
              >
                MEDIUM
              </div>
              <div
                className="pitch-pri-chip"
                style={{ background: "#f59e0b" }}
              >
                HIGH
              </div>
              <div
                className="pitch-pri-chip"
                style={{ background: "#f43f5e" }}
              >
                URGENT
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 12 · Use cases ───────── */}
      <section className="pdf-page">
        <PageChrome section="11 · Use cases" page={12} total={TOTAL} />
        <div className="pitch-content">
          <div className="pitch-eyebrow">Who&apos;s it for</div>
          <h2 className="pitch-h2" style={{ marginTop: 8 }}>
            Four teams Comniwork was built around.
          </h2>
          <p className="pitch-lede" style={{ marginTop: 12, maxWidth: 540 }}>
            Each persona below maps to features Comniwork already ships.
            No roadmap promises — these workflows work today.
          </p>

          <div className="pitch-reasons" style={{ marginTop: 22 }}>
            <div className="pitch-reason">
              <div className="num">CASE 01</div>
              <div className="title">Agencies & consulting teams</div>
              <p className="body">
                One workspace per client. Boards for active engagements,
                recurring &quot;weekly standup&quot; and &quot;monthly
                report&quot; cards, notes for runbooks. Calendar for
                the whole account.
              </p>
            </div>
            <div className="pitch-reason">
              <div className="num">CASE 02</div>
              <div className="title">Founding teams</div>
              <p className="body">
                A single product workspace with boards for engineering,
                growth, and ops. Notes for specs and decisions.
                Recurring tasks for the weekly metrics review.
              </p>
            </div>
            <div className="pitch-reason">
              <div className="num">CASE 03</div>
              <div className="title">Internal ops & back-office</div>
              <p className="body">
                Recurring close-out checklists, vendor renewals on the
                1st of every month, notes that double as SOPs.
                Notifications keep nothing from slipping.
              </p>
            </div>
            <div className="pitch-reason">
              <div className="num">CASE 04</div>
              <div className="title">Creative & content teams</div>
              <p className="body">
                A board per channel, cards per piece, checklists for
                production steps, calendar that becomes your editorial
                calendar by accident.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 13 · Tech & operations ───────── */}
      <section className="pdf-page">
        <PageChrome
          section="12 · Tech & operations"
          page={13}
          total={TOTAL}
        />
        <div className="pitch-content">
          <div className="pitch-eyebrow">Under the hood</div>
          <h2 className="pitch-h2" style={{ marginTop: 8 }}>
            A boring, proven stack. On purpose.
          </h2>
          <p className="pitch-lede" style={{ marginTop: 12, maxWidth: 540 }}>
            Nothing exotic. Every choice in Comniwork&apos;s stack is one
            you could hire for tomorrow, deploy in five minutes, and
            still be running in five years.
          </p>

          <div className="pitch-stack-grid" style={{ marginTop: 20 }}>
            {[
              ["Next.js 14", "App Router"],
              ["TypeScript", "End-to-end"],
              ["PostgreSQL", "Via Supabase"],
              ["Prisma", "ORM"],
              ["Supabase Auth", "Sessions"],
              ["Supabase Storage", "Attachments"],
              ["Tailwind CSS", "Design system"],
              ["Tiptap", "Rich text"],
              ["@dnd-kit", "Drag & drop"],
              ["next-themes", "Dark mode"],
              ["Vercel", "Hosting"],
              ["Sonner", "Toasts"],
            ].map(([name, role]) => (
              <div key={name} className="pitch-stack-chip">
                <div className="name">{name}</div>
                <div className="role">{role}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 22,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            <div className="pitch-card">
              <div className="pitch-h3">Operational posture</div>
              <ul style={{ marginTop: 10, paddingLeft: 16 }}>
                <li className="pitch-body">
                  Owned-by-you: code lives in your GitHub org from day one
                </li>
                <li className="pitch-body">
                  Deploys to your Vercel + your Supabase project
                </li>
                <li className="pitch-body">
                  Mobile-first responsiveness from the first component
                </li>
                <li className="pitch-body">
                  No AI slop, no architectural astronauts
                </li>
              </ul>
            </div>
            <div className="pitch-card">
              <div className="pitch-h3">Engagement model</div>
              <ul style={{ marginTop: 10, paddingLeft: 16 }}>
                <li className="pitch-body">
                  1–2 week discovery sprint: scope, risk, price
                </li>
                <li className="pitch-body">
                  Fixed-scope build (4–16 weeks) or weekly retainer
                </li>
                <li className="pitch-body">
                  Small scopes welcome: 2–4 week single-feature gigs
                </li>
                <li className="pitch-body">
                  Operations & on-call after launch
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 14 · Contact ───────── */}
      <section className="pdf-page">
        <PageChrome section="13 · Let’s talk" page={14} total={TOTAL} />
        <div className="pitch-content">
          <div className="pitch-eyebrow">Get in touch</div>
          <h2 className="pitch-h1" style={{ marginTop: 8 }}>
            Let&apos;s build the thing your team
            <br />
            actually needs.
          </h2>
          <p className="pitch-lede" style={{ marginTop: 14, maxWidth: 540 }}>
            Try Comniwork live, or get in touch about something custom for
            your team. I reply within one business day.
          </p>

          <div className="pitch-contact-grid" style={{ marginTop: 28 }}>
            <a
              href={`mailto:${CONTACT.email}`}
              className="pitch-contact-row"
              style={{ textDecoration: "none" }}
            >
              <span className="icon">
                <I.Mail size={18} />
              </span>
              <div>
                <div className="label">Email</div>
                <div className="value">{CONTACT.email}</div>
              </div>
            </a>

            <a
              href={CONTACT.website}
              className="pitch-contact-row"
              style={{ textDecoration: "none" }}
            >
              <span className="icon">
                <I.Link size={18} />
              </span>
              <div>
                <div className="label">Website</div>
                <div className="value">
                  pratyush-software-portfolio.vercel.app
                </div>
              </div>
            </a>

            <a
              href={CONTACT.linkedin}
              className="pitch-contact-row"
              style={{ textDecoration: "none" }}
            >
              <span className="icon">
                <I.User size={18} />
              </span>
              <div>
                <div className="label">LinkedIn</div>
                <div className="value">linkedin.com/in/pratyush-aswal</div>
              </div>
            </a>

            <a
              href={CONTACT.x}
              className="pitch-contact-row"
              style={{ textDecoration: "none" }}
            >
              <span className="icon">
                <I.Send size={18} />
              </span>
              <div>
                <div className="label">X (Twitter)</div>
                <div className="value">@PratyTech</div>
              </div>
            </a>
          </div>

          <div
            style={{
              marginTop: 36,
              padding: "22px 24px",
              borderRadius: 16,
              background:
                "linear-gradient(135deg, #4f46e5 0%, #6366f1 50%, #8b5cf6 100%)",
              color: "#fff",
            }}
          >
            <div
              style={{
                fontSize: 11,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.75)",
              }}
            >
              Next step
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                marginTop: 6,
                letterSpacing: "-0.01em",
              }}
            >
              Reply with what you&apos;re building — we&apos;ll come back
              with a plan and a price.
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 13,
                color: "rgba(255,255,255,0.9)",
              }}
            >
              {CONTACT.email} · 1 business day reply, every time
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: "-2mm",
              textAlign: "center",
              fontSize: 10,
              color: "#94a3b8",
            }}
          >
            © 2026 Comniwork · Built by Pratyush Aswal · All rights reserved.
          </div>
        </div>
      </section>
    </main>
  );
}

interface FeaturePageProps {
  page: number;
  section: string;
  eyebrow: string;
  title: string;
  lede: string;
  img: string;
  bullets: string[];
}

function FeaturePage({
  page,
  section,
  eyebrow,
  title,
  lede,
  img,
  bullets,
}: FeaturePageProps) {
  return (
    <section className="pdf-page">
      <PageChrome section={section} page={page} total={TOTAL} />
      <div className="pitch-content">
        <div className="pitch-eyebrow">{eyebrow}</div>
        <h2 className="pitch-h2" style={{ marginTop: 8 }}>
          {title}
        </h2>
        <p className="pitch-lede" style={{ marginTop: 12, maxWidth: 540 }}>
          {lede}
        </p>

        <figure style={{ margin: "22px 0 0" }}>
          <img src={img} alt={title} className="pitch-shot" />
        </figure>

        <ul className="pitch-feature-bullets">
          {bullets.map((b) => (
            <li key={b}>
              <span className="dot" />
              {b}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
