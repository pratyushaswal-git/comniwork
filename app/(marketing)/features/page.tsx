import { CTABanner } from "@/components/marketing/CTABanner";
import { FeatureRow } from "@/components/marketing/FeatureRow";
import { ScreenshotFrame } from "@/components/marketing/ScreenshotFrame";
import { SectionHeader } from "@/components/marketing/SectionHeader";

export const metadata = {
  title: "Features — every part of Comniwork",
  description:
    "A walkthrough of every module in Comniwork — kanban boards with real drag-and-drop, recurring task automation, rich-text notes, calendar planning, real-time notifications, mobile-first design, and dark mode.",
};

const FEATURES = [
  {
    eyebrow: "01 — Kanban",
    title: "Drag, drop, ship.",
    description:
      "A boards experience that respects the muscle memory you already have. Cards move smoothly between columns, columns reorder with a drag, and the keyboard works too.",
    bullets: [
      "Real pointer drag-and-drop with screen-reader announcements",
      "Filter by priority, assignee, or label",
      "Five default columns — rename, recolor, reorder freely",
    ],
    screenshot: {
      src: "/screenshots/board.png",
      alt: "Kanban board with multiple columns and colour-coded priority cards",
      width: 1440,
      height: 900,
    },
  },
  {
    eyebrow: "02 — Cards",
    title: "Everything a card should have. Nothing it shouldn't.",
    description:
      "Open any card for a full editing surface: description, assignees, due date, checklist, comments, attachments, and a complete activity log.",
    bullets: [
      "Checklists with a live progress bar",
      "@mentions in comments — they trigger notifications",
      "Activity log records every change, with who and when",
    ],
    screenshot: {
      src: "/screenshots/card-modal.png",
      alt: "Card detail modal with checklist, assignees, comments and activity log",
      width: 1440,
      height: 900,
    },
    reverse: true,
  },
  {
    eyebrow: "03 — Recurring",
    title: "Set it once. Forget it forever.",
    description:
      "Any card can be made recurring with one toggle. A fresh copy lands in your To Do column on schedule, pre-assigned to the same people.",
    bullets: [
      "Six rules: daily, weekly, biweekly, monthly, every Monday, 1st of month",
      "Pause and resume without losing the template",
      "Dedicated management view shows every recurring template",
    ],
    screenshot: {
      src: "/screenshots/recurring.png",
      alt: "Recurring tasks management view showing active and paused templates",
      width: 1440,
      height: 900,
    },
  },
  {
    eyebrow: "04 — Notes",
    title: "A doc, where the work happens.",
    description:
      "Tiptap-powered rich text with headings, lists, tables, code blocks, and links — organised into folders and pinned when they matter most.",
    bullets: [
      "Folder organisation with drag-to-move",
      "Pin the docs your team actually reads",
      "Quick scratchpad — never leave the page you're on",
    ],
    screenshot: {
      src: "/screenshots/notes.png",
      alt: "Notes module with a folder sidebar and a rich-text document",
      width: 1440,
      height: 900,
    },
    reverse: true,
  },
  {
    eyebrow: "05 — Calendar",
    title: "Plan the week, not just the day.",
    description:
      "A month view that mirrors your boards. Every due-dated card shows up, colour-coded by priority. Click any date to schedule a new task in place.",
    bullets: [
      "Cross-board view — filter to one if you want",
      "Click-date quick-add creates a card on that day",
      "Overdue rendered in red, today highlighted",
    ],
    screenshot: {
      src: "/screenshots/calendar.png",
      alt: "Calendar month view with task cards on due dates",
      width: 1440,
      height: 900,
    },
  },
  {
    eyebrow: "06 — Notifications",
    title: "Get told. Don't get spammed.",
    description:
      "Real-time notifications when you're assigned, mentioned, or when something you care about is due, overdue, or done. Mark one, mark all, get on with your day.",
    bullets: [
      "Six trigger types — every one is opt-in by behaviour, not setting",
      "Unread badge on the bell, on the mobile tab bar",
      "Deep-links straight to the relevant card",
    ],
    screenshot: {
      src: "/screenshots/notifications.png",
      alt: "Notifications dropdown showing assigned, mentioned and due-soon items",
      width: 1440,
      height: 900,
    },
    reverse: true,
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section className="relative mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
        <SectionHeader
          as="h1"
          eyebrow="Features"
          title="What's actually in the box"
          sub="No mock-ups, no roadmap promises — every screen below is a real, live screenshot of the product. Try them yourself with the demo workspace."
        />
      </section>

      <div className="mx-auto mt-16 max-w-6xl space-y-24 px-4 pb-20 sm:px-6 sm:space-y-32 sm:pb-24">
        {FEATURES.map((f) => (
          <FeatureRow key={f.title} {...f} />
        ))}
      </div>

      <section className="bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            eyebrow="Mobile-first"
            title="Built for the device you actually open"
            sub="Bottom nav, swipe-paginated boards, profile sheet — the mobile experience isn't a shrunken desktop, it's its own thing."
          />
          <div className="mt-12 grid items-center gap-10 md:grid-cols-2">
            <div className="flex justify-center">
              <ScreenshotFrame
                variant="phone"
                src="/screenshots/mobile-board.png"
                alt="Comniwork kanban on mobile, single-column swipe layout"
                width={390}
                height={844}
                className="w-[260px] sm:w-[300px]"
              />
            </div>
            <div className="flex justify-center">
              <ScreenshotFrame
                variant="phone"
                src="/screenshots/mobile-dashboard.png"
                alt="Comniwork dashboard on mobile with stat tiles and assigned tasks"
                width={390}
                height={844}
                className="w-[260px] sm:w-[300px]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <SectionHeader
          eyebrow="Dark mode"
          title="Native, not bolted on"
          sub="A single CSS variable swap re-themes the whole app. Every screen below was rendered the same way you see it."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <ScreenshotFrame
            src="/screenshots/dashboard-light.png"
            alt="Comniwork dashboard in light mode"
            width={1440}
            height={900}
          />
          <ScreenshotFrame
            src="/screenshots/dashboard-dark.png"
            alt="Comniwork dashboard in dark mode"
            width={1440}
            height={900}
          />
        </div>
      </section>

      <div className="pb-20 sm:pb-24">
        <CTABanner
          title="Want one of these, but yours?"
          sub="Tell us what you're building. We'll come back with a plan within a business day."
        />
      </div>
    </>
  );
}
