interface WordmarkProps {
  light?: boolean;
  size?: "base" | "md" | "lg";
}

export function Wordmark({ light = false, size = "md" }: WordmarkProps) {
  const dot = light ? "#A5B4FC" : "#4F46E5";
  const text = light ? "text-white" : "text-ink-900";
  const fs = size === "lg" ? "text-2xl" : size === "md" ? "text-lg" : "text-base";
  const box = size === "lg" ? 30 : 24;

  return (
    <div className="inline-flex items-center gap-2">
      <div className="relative" style={{ width: box, height: box }}>
        <div
          className="absolute inset-0 rounded-md"
          style={{ background: dot }}
        />
        <div
          className="absolute"
          style={{
            inset: "20%",
            background: light ? "#1E1B4B" : "#fff",
            borderRadius: "2px",
          }}
        />
        <div
          className="absolute rounded-sm"
          style={{
            left: "20%",
            top: "20%",
            width: "24%",
            height: "24%",
            background: dot,
          }}
        />
        <div
          className="absolute rounded-sm"
          style={{
            right: "20%",
            bottom: "20%",
            width: "24%",
            height: "24%",
            background: dot,
          }}
        />
      </div>
      <span className={`${fs} ${text} font-bold tracking-tight`}>Comniwork</span>
    </div>
  );
}
