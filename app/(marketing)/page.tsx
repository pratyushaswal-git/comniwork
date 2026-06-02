import Link from "next/link";
import { I } from "@/components/icons";
import { CTABanner } from "@/components/marketing/CTABanner";
import { FAQAccordion } from "@/components/marketing/FAQAccordion";
import { Hero } from "@/components/marketing/Hero";
import { LogoCloud } from "@/components/marketing/LogoCloud";
import { ScreenshotFrame } from "@/components/marketing/ScreenshotFrame";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { StatBlock } from "@/components/marketing/StatBlock";

export const metadata = {
  title: "Comniwork — We build software you'll actually use",
  description:
    "We design, build, and operate production-grade web apps for small teams. Comniwork is one we built — try it live, then talk to us about yours.",
};

const CAPABILITIES = [
  {
    icon: I.Sparkle,
    title: "Product engineering",
    body: "From greenfield builds to rescuing stalled projects — full-stack, with a bias for shipping.",
  },
  {
    icon: I.Pencil,
    title: "UX & design",
    body: "Interfaces that feel obvious. We design and build, so nothing gets lost in handoff.",
  },
  {
    icon: I.Settings,
    title: "Operations & on-call",
    body: "We keep what we ship running — monitoring, on-call, and steady iteration after launch.",
  },
];

const CASE_STUDY = [
  {
    src: "/screenshots/board.png",
    alt: "Kanban board with cards across To Do, In Progress, Review and Done columns",
    caption: "Drag-and-drop kanban with real-time updates",
  },
  {
    src: "/screenshots/notes.png",
    alt: "Notes editor with a rich-text document and folder sidebar",
    caption: "Notes with a rich-text editor, folders, and pinning",
  },
  {
    src: "/screenshots/calendar.png",
    alt: "Calendar month view with task cards on due dates",
    caption: "Calendar planning that mirrors your boards",
  },
];

const HOME_FAQ = [
  {
    q: "What does an engagement look like?",
    a: "We start with a one- to two-week discovery sprint to map scope, risk, and price. From there we either propose a fixed-scope build or move into a weekly retainer — your call.",
  },
  {
    q: "Who owns the code?",
    a: "You do, from day one. Code lives in your GitHub org, deploys to your hosting accounts, and runs on infrastructure you control.",
  },
  {
    q: "What's your tech stack?",
    a: "Next.js, TypeScript, Postgres, Prisma, Tailwind, and Vercel by default. We deviate when there's a real reason — never just for novelty.",
  },
  {
    q: "Can we hire you for a single feature?",
    a: "Yes — small scopes are welcome. A clear two- to four-week project is often the best way for us both to see if we work well together.",
  },
];

export default function Home() {
  return (
    <>
      <Hero />

      <LogoCloud />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <SectionHeader
          eyebrow="What we do"
          title="A small studio. Real software."
          sub="We're a tight team that designs, builds, and operates web apps. No outsourcing, no AI slop, no architectural astronauts."
        />
        <ul className="mt-12 grid gap-6 sm:grid-cols-3">
          {CAPABILITIES.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="rounded-2xl border border-ink-200 bg-surface p-6 shadow-card"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink-900">{title}</h3>
              <p className="mt-2 text-sm text-ink-600">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <StatBlock
          stats={[
            { value: "9", label: "Modules shipped" },
            { value: "100%", label: "Responsive" },
            { value: "Dark", label: "Mode native" },
            { value: "1d", label: "Avg reply" },
          ]}
        />
      </section>

      <section className="bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="Case study"
            title="Comniwork in 30 seconds"
            sub="A work management app for small teams. Kanban, recurring tasks, notes, calendar, notifications — designed, built, and operated by us. Try it live below."
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {CASE_STUDY.map((c) => (
              <figure
                key={c.src}
                className="rounded-xl border border-ink-200 bg-ink-50 p-3"
              >
                <ScreenshotFrame
                  src={c.src}
                  alt={c.alt}
                  width={1440}
                  height={900}
                />
                <figcaption className="px-2 pb-1 pt-3 text-sm text-ink-600">
                  {c.caption}
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/features"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-card hover:bg-indigo-700"
            >
              See all features <I.ArrowR size={16} />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink-200 bg-surface px-6 py-3 text-sm font-semibold text-ink-700 hover:bg-ink-50"
            >
              Try the live demo
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-24">
        <SectionHeader
          eyebrow="Common questions"
          title="The short version"
          sub="More on the full FAQ page."
        />
        <div className="mt-10">
          <FAQAccordion items={HOME_FAQ} openFirst />
        </div>
        <div className="mt-6 text-center">
          <Link
            href="/faq"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:underline"
          >
            See all FAQs <I.ArrowR size={14} />
          </Link>
        </div>
      </section>

      <div className="pb-20 sm:pb-24">
        <CTABanner
          secondary={{
            label: "Download pitch deck",
            href: "/downloads/comniwork-pitch.pdf",
          }}
        />
      </div>
    </>
  );
}
