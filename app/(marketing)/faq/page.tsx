import { CTABanner } from "@/components/marketing/CTABanner";
import { FAQAccordion } from "@/components/marketing/FAQAccordion";
import { SectionHeader } from "@/components/marketing/SectionHeader";

export const metadata = {
  title: "FAQ — frequently asked questions",
  description:
    "Answers to the questions we hear most about how we work, what we charge, what we build, and what happens after launch.",
};

const FAQS = [
  {
    q: "What kinds of projects do you take on?",
    a: "Web apps, mostly. We're at our best on internal tools, SaaS MVPs, dashboards, and admin systems — anywhere a small team needs a tightly-built product and doesn't want a fifty-person agency. Marketing sites we'll do for existing clients, but they aren't where we shine.",
  },
  {
    q: "How long does a typical build take?",
    a: "Most engagements are four to sixteen weeks. A small focused product (think: an MVP that does one thing well) is usually four to eight weeks. A more substantial build with multiple modules is eight to sixteen. We share a weekly demo so there are no eight-week silences.",
  },
  {
    q: "What's the tech stack?",
    a: "Next.js (App Router), TypeScript, Postgres, Prisma, Tailwind, Supabase for auth + storage, and Vercel for hosting. We deviate when there's a real reason — but we've put in the reps on this stack and it gets things shipped.",
  },
  {
    q: "Who owns the code?",
    a: "You do, from day one. We push to your GitHub org, deploy to your hosting accounts, and use your domains. If we part ways, you keep everything — no proprietary frameworks, no licence keys.",
  },
  {
    q: "Do you do design too?",
    a: "Yes. We design and build in the same team, which means no death-by-handoff. We're product designers as much as engineers — opinionated about UX, allergic to clutter.",
  },
  {
    q: "Can we white-label Comniwork?",
    a: "Possibly. Reach out — if your use case is close enough to the original, it can be cheaper to fork and customise than to build from scratch. We'll be honest about which path makes sense.",
  },
  {
    q: "What about after launch?",
    a: "We include thirty days of post-launch support on every Build engagement. Beyond that, most clients move to a weekly retainer for ongoing iteration and on-call coverage. Cancel anytime after the first month.",
  },
  {
    q: "Do you do on-call?",
    a: "For products we built, yes — as an add-on. We don't take on on-call for systems we didn't build, because we'd be guessing.",
  },
  {
    q: "Do you work with junior or solo founders?",
    a: "Often. We're happy to act as a fractional tech team for non-technical founders. We'll explain trade-offs in plain language and we won't hide behind jargon.",
  },
  {
    q: "Where are you based? Time zones?",
    a: "We work remote-first. Most of our team overlaps with EU and US business hours; we'll set a regular sync time that works for both of us at kickoff.",
  },
  {
    q: "How do you handle data and security?",
    a: "By default everything runs on your own Supabase + Vercel accounts, so no production data ever sits in ours. We follow standard practices — least-privilege auth, no secrets in source, dependency updates as a normal part of the work.",
  },
  {
    q: "Can we see real work, not just Comniwork?",
    a: "Comniwork is our public reference build because we own it end-to-end. For client work under NDA we can share specifics in a call.",
  },
];

export default function FAQPage() {
  return (
    <>
      <section className="relative mx-auto max-w-3xl px-4 pt-16 sm:px-6 sm:pt-24">
        <SectionHeader
          as="h1"
          eyebrow="FAQ"
          title="Frequently asked questions"
          sub="If yours isn't here, the contact form takes about a minute."
        />
        <div className="mt-12 pb-20">
          <FAQAccordion items={FAQS} />
        </div>
      </section>

      <div className="pb-20 sm:pb-24">
        <CTABanner
          title="Still got a question?"
          sub="A real person reads every message and replies within a business day."
          primary={{ label: "Ask us", href: "/contact" }}
        />
      </div>
    </>
  );
}
