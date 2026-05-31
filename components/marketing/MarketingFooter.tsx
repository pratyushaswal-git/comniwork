import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";

interface FooterColumn {
  title: string;
  links: { href: string; label: string; external?: boolean }[];
}

const COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
      { href: "/faq", label: "FAQ" },
      { href: "/login", label: "Login" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "mailto:pratyush.aswal@gmail.com", label: "Email us", external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-ink-200 bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Wordmark />
            <p className="mt-3 max-w-xs text-sm text-ink-500">
              We design, build, and operate production-grade web apps.
              Comniwork is one we built.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-500">
                {col.title}
              </h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a
                        href={l.href}
                        className="text-sm text-ink-700 hover:text-indigo-600"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        className="text-sm text-ink-700 hover:text-indigo-600"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-ink-200 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-ink-500">
            © {new Date().getFullYear()} Comniwork. All rights reserved.
          </p>
          <p className="text-xs text-ink-500">
            Built with Next.js, Postgres, and good taste.
          </p>
        </div>
      </div>
    </footer>
  );
}
