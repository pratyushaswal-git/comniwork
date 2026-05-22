interface WorkspaceProps {
  name?: string;
  color?: string;
  subtle?: boolean;
  size?: number;
}

export function Workspace({
  name = "Spark Agency",
  color = "#4F46E5",
  subtle = false,
  size = 28,
}: WorkspaceProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        background: subtle ? "#F1F5F9" : color,
        fontSize: size * 0.42,
      }}
      className={`rounded-md inline-flex items-center justify-center font-bold ${
        subtle ? "text-ink-700" : "text-white"
      }`}
    >
      {name[0]}
    </div>
  );
}
