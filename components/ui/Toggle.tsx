"use client";

interface ToggleProps {
  on: boolean;
  onChange?: (value: boolean) => void;
}

export function Toggle({ on, onChange }: ToggleProps) {
  return (
    <div
      className={`toggle ${on ? "on" : ""}`}
      role="switch"
      aria-checked={on}
      onClick={() => onChange?.(!on)}
    />
  );
}
