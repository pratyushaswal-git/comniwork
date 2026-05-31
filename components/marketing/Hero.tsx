import Link from "next/link";
import { I } from "@/components/icons";
import { BackgroundDecor } from "./BackgroundDecor";
import { ScreenshotFrame } from "./ScreenshotFrame";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <BackgroundDecor variant="hero" />
      <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-600/30 bg-indigo-600/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
            <I.Sparkle size={14} /> Built by humans, for human teams
          </div>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
            Software that ships.
            <br />
            <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
              Software that&apos;s used.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-ink-600 sm:text-lg">
            We design, build, and operate production-grade web apps for small
            teams. Comniwork is one we built — try it live, then talk to us
            about yours.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-indigo-700"
            >
              Start a project <I.ArrowR size={16} />
            </Link>
            <Link
              href="/features"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-ink-200 bg-surface px-6 py-3 text-sm font-semibold text-ink-700 transition hover:bg-ink-50"
            >
              See Comniwork live
            </Link>
          </div>
        </div>

        <div className="mt-14 sm:mt-20">
          <ScreenshotFrame
            src="/screenshots/dashboard-light.png"
            alt="Comniwork dashboard showing assigned tasks, stats, and recently updated cards"
            width={1440}
            height={900}
            priority
            className="mx-auto max-w-5xl"
          />
        </div>
      </div>
    </section>
  );
}
