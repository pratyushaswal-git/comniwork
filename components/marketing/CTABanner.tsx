import Link from "next/link";
import { I } from "@/components/icons";
import { BackgroundDecor } from "./BackgroundDecor";

interface CTABannerProps {
  title?: string;
  sub?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}

export function CTABanner({
  title = "Have a project in mind?",
  sub = "Tell us what you're building. We'll come back within a business day with a plan and a price.",
  primary = { label: "Start a project", href: "/contact" },
  secondary,
}: CTABannerProps) {
  return (
    <section className="relative mx-auto max-w-6xl px-4 sm:px-6">
      <div className="relative overflow-hidden rounded-2xl bg-indigo-850 px-6 py-12 text-white shadow-modal sm:px-12 sm:py-16">
        <BackgroundDecor variant="cta" />
        <div className="relative mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-base text-indigo-100 sm:text-lg">{sub}</p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={primary.href}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-card transition hover:bg-indigo-50"
            >
              {primary.label} <I.ArrowR size={16} />
            </Link>
            {secondary && (
              <Link
                href={secondary.href}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
