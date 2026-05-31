import { I } from "@/components/icons";
import { cn } from "@/lib/utils";
import { ScreenshotFrame } from "./ScreenshotFrame";

interface FeatureRowProps {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  screenshot: { src: string; alt: string; width: number; height: number };
  reverse?: boolean;
}

// Alternating image + copy row. `reverse` flips on desktop only — mobile
// always stacks copy-above-image for consistent reading order.
export function FeatureRow({
  eyebrow,
  title,
  description,
  bullets,
  screenshot,
  reverse,
}: FeatureRowProps) {
  return (
    <div
      className={cn(
        "grid items-center gap-10 lg:grid-cols-2 lg:gap-16",
        reverse && "lg:[&>div:first-child]:order-2",
      )}
    >
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          {eyebrow}
        </div>
        <h3 className="mt-2 text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
          {title}
        </h3>
        <p className="mt-3 text-base text-ink-600">{description}</p>
        <ul className="mt-5 space-y-3">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-3 text-sm text-ink-700">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <I.Check size={12} />
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <ScreenshotFrame
          src={screenshot.src}
          alt={screenshot.alt}
          width={screenshot.width}
          height={screenshot.height}
        />
      </div>
    </div>
  );
}
