"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { I } from "@/components/icons";
import { Wordmark } from "@/components/ui/Wordmark";
import { cn } from "@/lib/utils";
import { HeaderThemeToggle } from "./HeaderThemeToggle";

interface NavLink {
  href: string;
  label: string;
}

const NAV: NavLink[] = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

interface MarketingHeaderProps {
  // Server-resolved sign-in state so the header can render the right CTA
  // ("Login" vs. "Open dashboard") immediately without a client flicker.
  isSignedIn: boolean;
}

export function MarketingHeader({ isSignedIn }: MarketingHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Close the mobile sheet on route change.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-ink-200/70 bg-surface/85 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6"
      >
        <Link
          href="/"
          className="-ml-1 rounded px-1 py-1"
          aria-label="Comniwork — Home"
        >
          <Wordmark />
        </Link>
        <ul className="ml-6 hidden items-center gap-1 md:flex">
          {NAV.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-ink-900"
                      : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="ml-auto flex items-center gap-2">
          <HeaderThemeToggle />
          {isSignedIn ? (
            <Link
              href="/dashboard"
              className="hidden rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-card hover:bg-indigo-700 sm:inline-flex"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-md px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100 sm:inline-flex"
              >
                Login
              </Link>
              <Link
                href="/contact"
                className="hidden rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-card hover:bg-indigo-700 sm:inline-flex"
              >
                Get a quote
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-md p-2 text-ink-700 hover:bg-ink-100 md:hidden"
          >
            {open ? <I.X size={20} /> : <I.List size={20} />}
          </button>
        </div>
      </nav>
      {/* Mobile sheet */}
      {open && (
        <div className="border-t border-ink-200 bg-surface md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {NAV.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 border-t border-ink-200 pt-3">
              {isSignedIn ? (
                <Link
                  href="/dashboard"
                  className="block rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Open dashboard
                </Link>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    className="flex-1 rounded-md border border-ink-200 px-3 py-2 text-center text-sm font-medium text-ink-700"
                  >
                    Login
                  </Link>
                  <Link
                    href="/contact"
                    className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    Get a quote
                  </Link>
                </div>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
