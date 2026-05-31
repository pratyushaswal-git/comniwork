import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  sub?: string;
  align?: "left" | "center";
  className?: string;
  // Heading level — `h1` at the top of a page, `h2` for inner sections.
  // Defaults to h2 so existing call sites keep their hierarchy.
  as?: "h1" | "h2";
}

// Small reusable header for marketing sections — eyebrow tag + heading + sub.
export function SectionHeader({
  eyebrow,
  title,
  sub,
  align = "center",
  className,
  as: Tag = "h2",
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow && (
        <div className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          {eyebrow}
        </div>
      )}
      <Tag className="mt-2 text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
        {title}
      </Tag>
      {sub && <p className="mt-3 text-base text-ink-500 sm:text-lg">{sub}</p>}
    </div>
  );
}
