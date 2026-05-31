// Text-only "tech we use" strip. Keeps things trademark-safe and looks
// intentional at small sizes — no fake brand logos.
const STACK = [
  "Next.js",
  "TypeScript",
  "Postgres",
  "Prisma",
  "Supabase",
  "Tailwind",
  "Tiptap",
  "Vercel",
];

export function LogoCloud() {
  return (
    <div className="border-y border-ink-200 bg-ink-50/60">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-center text-xs font-bold uppercase tracking-wider text-ink-500">
          Built on the boring stack — so it stays boring in production
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {STACK.map((s) => (
            <span
              key={s}
              className="text-sm font-semibold tracking-tight text-ink-500"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
