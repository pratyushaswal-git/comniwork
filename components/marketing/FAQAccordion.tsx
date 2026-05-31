"use client";

import { useState } from "react";
import { I } from "@/components/icons";
import { cn } from "@/lib/utils";

export interface FAQItem {
  q: string;
  a: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
  // When true, the first item is open by default. Useful for a "preview"
  // section on the home page; false on the dedicated /faq page so users
  // see the full list at a glance.
  openFirst?: boolean;
}

export function FAQAccordion({ items, openFirst = false }: FAQAccordionProps) {
  const [open, setOpen] = useState<number | null>(openFirst ? 0 : null);
  return (
    <div className="divide-y divide-ink-200 rounded-xl border border-ink-200 bg-surface">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-base font-semibold text-ink-900">
                {item.q}
              </span>
              <I.Chevron
                size={18}
                className={cn(
                  "flex-shrink-0 text-ink-500 transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-5 -mt-1 text-sm leading-relaxed text-ink-600">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
