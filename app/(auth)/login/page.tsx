"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signIn } from "@/app/(auth)/actions";
import { I } from "@/components/icons";
import { Checkbox } from "@/components/ui/Checkbox";
import { Wordmark } from "@/components/ui/Wordmark";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Render client-side only — keeps browser extensions (password managers)
  // from corrupting server HTML and triggering a hydration error.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function attempt(e: string, p: string) {
    setError(null);
    setPending(true);
    const res = await signIn(e, p);
    // On success the action redirects; only errors return here.
    if (res?.error) {
      setError(res.error);
      setPending(false);
    }
  }

  if (!mounted) return null;

  return (
    <>
      <div className="flex items-center justify-center mb-7">
        <Wordmark light size="lg" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          attempt(email, pw);
        }}
        className="bg-surface rounded-2xl shadow-modal p-8 border border-white/10"
      >
        <h1 className="text-[26px] leading-tight font-bold text-ink-900 tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-ink-500 mt-1">Work together, simply.</p>

        {error && (
          <div className="mt-4 text-[13px] text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="mt-5 space-y-3.5">
          <label className="block">
            <span className="text-xs font-semibold text-ink-700">Email</span>
            <div className="relative mt-1.5">
              <I.Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="email"
                required
                suppressHydrationWarning
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full bg-ink-50 focus:bg-surface border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none transition"
              />
            </div>
          </label>

          <label className="block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink-700">
                Password
              </span>
              <a
                href="#"
                className="text-xs text-indigo-600 font-medium hover:underline"
              >
                Forgot?
              </a>
            </div>
            <div className="relative mt-1.5">
              <I.Lock
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type={show ? "text" : "password"}
                required
                suppressHydrationWarning
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-ink-50 focus:bg-surface border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg pl-9 pr-9 py-2.5 text-sm outline-none transition"
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                // Prevent the focused input from blurring on press — without
                // this, the first click on the eye (while the password field
                // is focused) is swallowed and the toggle needs a second click.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-700"
              >
                {show ? <I.EyeOff size={16} /> : <I.Eye size={16} />}
              </button>
            </div>
          </label>

          <label className="flex items-center gap-2 pt-1 select-none cursor-pointer">
            <Checkbox checked={keep} onChange={setKeep} />
            <span className="text-xs text-ink-600">
              Keep me signed in on this device
            </span>
          </label>

          <button
            type="submit"
            disabled={pending}
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-lg py-2.5 text-sm transition shadow-card"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>

          <div className="flex items-center gap-3 my-2">
            <div className="flex-1 h-px bg-ink-200" />
            <span className="text-[10px] uppercase tracking-wider text-ink-400 font-semibold">
              or
            </span>
            <div className="flex-1 h-px bg-ink-200" />
          </div>

          <button
            type="button"
            disabled={pending}
            onClick={() => attempt(DEMO_EMAIL, DEMO_PASSWORD)}
            className="w-full bg-indigo-600/[.06] hover:bg-indigo-600/10 disabled:opacity-60 text-indigo-700 dark:bg-indigo-500/15 dark:hover:bg-indigo-500/25 dark:text-indigo-200 font-semibold rounded-lg py-2.5 text-sm flex items-center justify-center gap-2 transition border border-indigo-600/20 dark:border-indigo-500/30"
          >
            <I.Sparkle size={15} /> Try the demo workspace
          </button>
        </div>

        <p className="text-xs text-ink-500 text-center mt-6">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-indigo-600 font-semibold hover:underline"
          >
            Sign up
          </Link>
        </p>
      </form>

      <p className="text-[11px] text-indigo-200/60 text-center mt-5">
        By signing in you agree to our Terms &amp; Privacy.
      </p>
    </>
  );
}
