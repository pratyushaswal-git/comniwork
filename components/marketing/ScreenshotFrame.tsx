import Image from "next/image";
import { cn } from "@/lib/utils";

interface ScreenshotFrameProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  variant?: "browser" | "phone";
  className?: string;
  // When true, marks the image as "above the fold" so Next prioritises it.
  priority?: boolean;
}

// Wraps a real product screenshot in a faux device chrome so it reads as
// "look, real software" rather than a flat asset. Browser variant adds a
// title bar with traffic-light dots; phone variant adds a thin rounded bezel.
export function ScreenshotFrame({
  src,
  alt,
  width,
  height,
  variant = "browser",
  className,
  priority,
}: ScreenshotFrameProps) {
  if (variant === "phone") {
    return (
      <div
        className={cn(
          "relative inline-block rounded-[28px] bg-ink-900 p-2 phone-shadow",
          className,
        )}
      >
        <div className="overflow-hidden rounded-[22px] bg-surface">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            priority={priority}
            sizes="(max-width: 768px) 80vw, 320px"
            className="block h-auto w-full"
          />
        </div>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-ink-200 bg-surface shadow-modal",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-ink-200 bg-ink-50 px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
        <div className="ml-3 hidden h-5 flex-1 items-center rounded bg-ink-100 px-2 text-[10px] text-ink-500 sm:flex">
          comniwork.app
        </div>
      </div>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 1024px"
        className="block h-auto w-full"
      />
    </div>
  );
}
