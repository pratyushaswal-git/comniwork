"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Wordmark } from "@/components/ui/Wordmark";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-screen bg-ink-50 flex flex-col items-center justify-center px-6 text-center">
      <Wordmark size="lg" />
      <h1 className="mt-8 text-lg font-semibold text-ink-900">
        Something went wrong
      </h1>
      <p className="mt-1.5 text-sm text-ink-500 max-w-sm">
        An unexpected error occurred. You can try again, or head back to your
        dashboard.
      </p>
      <div className="mt-6 flex items-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          Try again
        </button>
        <Link
          href="/dashboard"
          className="inline-flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-100 transition-colors"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
