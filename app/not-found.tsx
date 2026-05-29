import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-ink-50 flex flex-col items-center justify-center px-6 text-center">
      <Wordmark size="lg" />
      <p className="mt-8 text-5xl font-bold tracking-tight text-ink-900">404</p>
      <h1 className="mt-2 text-lg font-semibold text-ink-900">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-1.5 text-sm text-ink-500 max-w-sm">
        The link may be broken, or the page may have been moved or deleted.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
