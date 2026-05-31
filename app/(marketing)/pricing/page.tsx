import Link from "next/link";
import { I } from "@/components/icons";
import { CTABanner } from "@/components/marketing/CTABanner";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Pricing — engagement models",
  description:
    "Every project is quoted on scope, not seats. Discovery sprints, fixed-scope builds, and weekly retainers — pick the shape that fits.",
};

interface Tier {
  name: string;
  tag?: string;
  description: string;
  duration: string;
  bestFor: string;
  includes: string[];
  highlighted?: boolean;
}

const TIERS: Tier[] = [
  {
    name: "Discovery sprint",
    description:
      "A focused engagement to de-risk a build before you commit. We come out with a written plan, a fixed price, and a working prototype.",
    duration: "1–2 weeks",
    bestFor: "You have an idea and need to know it's real before you bet on it.",
    includes: [
      "Stakeholder interviews + technical discovery",
      "Clickable prototype of the riskiest flow",
      "Scope, timeline, and fixed-price proposal",
      "Architecture sketch + tech-stack recommendation",
    ],
  },
  {
    name: "Build",
    tag: "Most common",
    description:
      "We ship the product end-to-end. Design, frontend, backend, infrastructure, and a launch. You get working software, your team gets the code.",
    duration: "4–16 weeks",
    bestFor: "You know what you want built and want one team to ship it.",
    includes: [
      "Full product engineering — UI, API, database, deploy",
      "Weekly demos with working software",
      "Code in your GitHub org from day one",
      "Launch plan + 30 days of post-launch support",
    ],
    highlighted: true,
  },
  {
    name: "Retainer",
    description:
      "A steady weekly engagement to evolve software we (or someone else) built. Predictable cadence, no minimum lock-in past the first month.",
    duration: "Weekly, ongoing",
    bestFor: "You have a live product and need senior help to keep moving.",
    includes: [
      "Fixed weekly hours, billed monthly",
      "Roadmap planning + steady iteration",
      "On-call coverage available as an add-on",
      "Cancel anytime after the first month",
    ],
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="relative mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
        <SectionHeader
          as="h1"
          eyebrow="Pricing"
          title="Every project quoted on scope"
          sub="We don't sell seats — we sell engagements. Pick the shape that fits, tell us what you're building, and we'll come back with a price."
        />
      </section>

      <div className="mx-auto mt-16 grid max-w-6xl gap-6 px-4 pb-20 sm:px-6 lg:grid-cols-3 lg:gap-8">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={cn(
              "relative flex flex-col rounded-2xl border bg-surface p-6 shadow-card sm:p-8",
              tier.highlighted
                ? "border-indigo-600 ring-2 ring-indigo-600/20"
                : "border-ink-200",
            )}
          >
            {tier.tag && (
              <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                {tier.tag}
              </span>
            )}
            <h3 className="text-xl font-bold text-ink-900">{tier.name}</h3>
            <div className="mt-1 text-sm font-semibold text-indigo-600">
              {tier.duration}
            </div>
            <p className="mt-3 text-sm text-ink-600">{tier.description}</p>
            <p className="mt-4 rounded-lg bg-ink-50 px-3 py-2.5 text-xs text-ink-600">
              <span className="font-semibold text-ink-700">Best for:</span>{" "}
              {tier.bestFor}
            </p>
            <ul className="mt-5 flex-1 space-y-3">
              {tier.includes.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 text-sm text-ink-700"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <I.Check size={12} />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className={cn(
                "mt-7 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition",
                tier.highlighted
                  ? "bg-indigo-600 text-white shadow-card hover:bg-indigo-700"
                  : "border border-ink-200 bg-surface text-ink-700 hover:bg-ink-50",
              )}
            >
              Talk to us <I.ArrowR size={14} />
            </Link>
          </div>
        ))}
      </div>

      <section className="mx-auto max-w-3xl px-4 pb-20 text-center sm:px-6 sm:pb-24">
        <p className="text-sm text-ink-500">
          Not sure which shape fits?{" "}
          <Link href="/contact" className="font-semibold text-indigo-600 hover:underline">
            Drop us a line
          </Link>{" "}
          — a 20-minute call usually figures it out.
        </p>
      </section>

      <div className="pb-20 sm:pb-24">
        <CTABanner
          title="Ready when you are"
          sub="Tell us what you're building. We'll come back with a plan and a price within a business day."
        />
      </div>
    </>
  );
}
