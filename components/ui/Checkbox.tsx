"use client";

import { I } from "@/components/icons";

interface CheckboxProps {
  checked: boolean;
  onChange?: (value: boolean) => void;
}

export function Checkbox({ checked, onChange }: CheckboxProps) {
  return (
    <div
      className={`check ${checked ? "checked" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked);
      }}
    >
      {checked && <I.Check size={12} className="text-white" strokeWidth={3} />}
    </div>
  );
}
