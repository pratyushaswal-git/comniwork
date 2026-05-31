import { Skeleton } from "@/components/ui/Skeleton";

// Loading skeleton for the workspace settings page — mirrors its layout
// (header + Profile / Members / Danger Zone section cards) so the screen
// doesn't sit blank while data loads.
export default function Loading() {
  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-[760px] mx-auto px-5 sm:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>

        {/* Three section cards (Profile / Members / Danger Zone) */}
        {[0, 1, 2].map((i) => (
          <section
            key={i}
            className="bg-surface border border-ink-200 rounded-xl shadow-card overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-ink-100 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <div className="p-5 space-y-3">
              <Skeleton className="h-9 w-full rounded-md" />
              {i === 1 && (
                <>
                  <Skeleton className="h-9 w-full rounded-md" />
                  <Skeleton className="h-9 w-3/4 rounded-md" />
                </>
              )}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
