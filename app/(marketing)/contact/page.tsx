import { I } from "@/components/icons";
import { ContactForm } from "@/components/marketing/ContactForm";
import { SectionHeader } from "@/components/marketing/SectionHeader";

export const metadata = {
  title: "Contact — tell us what you're building",
  description:
    "Start a project, ask about a retainer, or just say hi. A real person reads every message and replies within a business day.",
};

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeader
        as="h1"
        eyebrow="Contact"
        title="Tell us what you're building"
        sub="A real person reads every message and replies within a business day."
      />

      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
        <ContactForm />

        <aside className="space-y-6">
          <InfoCard
            icon={<I.Mail size={18} />}
            title="Email"
            body={
              <a
                href="mailto:pratyush.aswal@gmail.com"
                className="text-indigo-600 hover:underline"
              >
                pratyush.aswal@gmail.com
              </a>
            }
          />
          <InfoCard
            icon={<I.Clock size={18} />}
            title="Response time"
            body="We reply within one business day, usually faster. Discovery calls are scheduled within the same week."
          />
          <InfoCard
            icon={<I.Briefcase size={18} />}
            title="What to include"
            body="A sentence about what you're building, who it's for, and roughly when you need it. We'll come back with questions, a plan, and a price."
          />
          <InfoCard
            icon={<I.Sparkle size={18} />}
            title="Want to test-drive Comniwork first?"
            body={
              <a
                href="/login"
                className="text-indigo-600 hover:underline"
              >
                Open the demo workspace →
              </a>
            }
          />
        </aside>
      </div>
    </section>
  );
}

function InfoCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-ink-200 bg-surface p-5 shadow-card">
      <div className="flex items-center gap-2 text-indigo-600">{icon}</div>
      <h3 className="mt-2 text-sm font-bold text-ink-900">{title}</h3>
      <div className="mt-1 text-sm text-ink-600">{body}</div>
    </div>
  );
}
