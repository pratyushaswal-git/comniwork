"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const SunIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MoonIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);
const SystemIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </svg>
);

const ORDER = ["light", "dark", "system"] as const;
const META = {
  light: { Icon: SunIcon, label: "Light" },
  dark: { Icon: MoonIcon, label: "Dark" },
  system: { Icon: SystemIcon, label: "System" },
};

// Menu-row button that cycles Light → Dark → System.
export function ThemeToggle({
  className = "",
  onChange,
  role,
}: {
  className?: string;
  onChange?: () => void;
  role?: string;
}) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const current = (mounted ? (theme as keyof typeof META) : "system") ?? "system";
  const { Icon, label } = META[current] ?? META.system;

  return (
    <button
      type="button"
      role={role}
      onClick={() => {
        const idx = ORDER.indexOf(current as (typeof ORDER)[number]);
        setTheme(ORDER[(idx + 1) % ORDER.length]);
        onChange?.();
      }}
      className={`w-full flex items-center hover:bg-ink-50 transition-colors ${className}`}
    >
      <Icon size={15} />
      <span className="text-ink-500">Theme</span>
      <span className="ml-auto text-ink-500" suppressHydrationWarning>
        {mounted ? label : ""}
      </span>
    </button>
  );
}
