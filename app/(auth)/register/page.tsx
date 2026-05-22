"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { I } from "@/components/icons";
import { Wordmark } from "@/components/ui/Wordmark";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);

  const createAccount = () => router.push("/dashboard");

  return (
    <>
      <div className="flex items-center justify-center mb-7">
        <Wordmark light size="lg" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createAccount();
        }}
        className="bg-white rounded-2xl shadow-modal p-8 border border-white/10"
      >
        <h1 className="text-[26px] leading-tight font-bold text-ink-900 tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-ink-500 mt-1">
          Work together, simply — get started in seconds.
        </p>

        <div className="mt-6 space-y-3.5">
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full bg-ink-50 focus:bg-white border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none transition"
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full bg-ink-50 focus:bg-white border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none transition"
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
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full bg-ink-50 focus:bg-white border border-ink-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/15 rounded-lg pl-9 pr-9 py-2.5 text-sm outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-700"
              >
                {show ? <I.EyeOff size={16} /> : <I.Eye size={16} />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg py-2.5 text-sm transition shadow-card"
          >
            Create account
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
            className="w-full border border-ink-200 hover:bg-ink-50 text-ink-700 font-medium rounded-lg py-2.5 text-sm flex items-center justify-center gap-2 transition"
          >
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.15-4.53H2.18v2.84A11 11 0 0 0 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.85 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.35-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.93l3.67-2.83z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.07.56 4.21 1.65l3.15-3.15C17.45 2.1 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.67 2.83C6.71 7.3 9.14 5.38 12 5.38z"
              />
            </svg>
            Continue with Google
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
