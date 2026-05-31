// Decorative soft gradient blobs used behind hero / CTA sections.
// Pure CSS, no JS. aria-hidden because it carries no meaning.

interface BackgroundDecorProps {
  variant?: "hero" | "subtle" | "cta";
}

export function BackgroundDecor({ variant = "hero" }: BackgroundDecorProps) {
  if (variant === "cta") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full opacity-60 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,.45), transparent 70%)" }}
        />
        <div
          className="absolute -bottom-40 -right-24 h-[480px] w-[480px] rounded-full opacity-60 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(79,70,229,.55), transparent 70%)" }}
        />
      </div>
    );
  }
  if (variant === "subtle") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute top-0 right-0 h-[380px] w-[380px] rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(79,70,229,.18), transparent 70%)" }}
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(79,70,229,.30), transparent 65%)" }}
      />
      <div
        className="absolute top-20 -right-32 h-[460px] w-[460px] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(139,92,246,.25), transparent 65%)" }}
      />
      <div
        className="absolute -bottom-32 left-10 h-[420px] w-[420px] rounded-full opacity-40 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(16,185,129,.18), transparent 65%)" }}
      />
    </div>
  );
}
