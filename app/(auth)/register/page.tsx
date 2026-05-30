"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signUp } from "@/app/(auth)/actions";
import { I } from "@/components/icons";
import { Wordmark } from "@/components/ui/Wordmark";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Render client-side only — keeps browser extensions (password managers)
  // from corrupting server HTML and triggering a hydration error.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  async function attempt() {
    setError(null);
    setNotice(null);
    setPending(true);
    const res = await signUp(name, email, pw);
    // On full success (confirmation disabled) the action redirects; only
    // errors and the "check your email" notice return here.
    if (res?.error) {
      setError(res.error);
      setPending(false);
    } else if (res?.notice) {
      setNotice(res.notice);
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
          attempt();
        }}
        className="bg-surface rounded-2xl shadow-modal p-8 border border-white/10"
      >
        <h1 className="text-[26px] leading-tight font-bold text-ink-900 tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-ink-500 mt-1">
          Work together, simply — get started in seconds.
        </p>

        {error && (
          <div className="mt-4 text-[13px] text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 text-[13px] text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2 flex items-start gap-2">
            <I.Mail size={15} className="mt-0.5 flex-shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="mt-5 space-y-3.5">
          <label className="block">
            <span className="text-xs font-semibold text-ink-700">
              Full name
            </span>
            <div className="relative mt-1.5">
              <I.User
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="text"
                required
                suppressHydrationWarning
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full bg-ink-50 focus:bg-surface border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none transition"
              />
            </div>
          </label>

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
            <span className="text-xs font-semibold text-ink-700">
              Password
            </span>
            <div className="relative mt-1.5">
              <I.Lock
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type={show ? "text" : "password"}
                required
                minLength={6}
                suppressHydrationWarning
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="At least 6 characters"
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

          <button
            type="submit"
            disabled={pending || !!notice}
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-lg py-2.5 text-sm transition shadow-card"
          >
            {pending
              ? "Creating account…"
              : notice
                ? "Check your email"
                : "Create account"}
          </button>
        </div>

        <p className="text-xs text-ink-500 text-center mt-6">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-indigo-600 font-semibold hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>

      <p className="text-[11px] text-indigo-200/60 text-center mt-5">
        By creating an account you agree to our Terms &amp; Privacy.
      </p>
    </>
  );
}
