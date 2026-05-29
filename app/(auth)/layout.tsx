import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { DueDate } from "@/components/ui/DueDate";
import { PriorityBadge } from "@/components/ui/PriorityBadge";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="login-bg min-h-dvh w-full relative overflow-hidden flex items-center justify-center p-6 sm:p-8">
      <div className="absolute inset-0 login-grid" />

      {/* Decorative floating cards */}
      <div
        className="hidden lg:block absolute left-[8%] top-[18%] rotate-[-8deg] anim-fade"
        style={{ animationDelay: ".1s" }}
      >
        <div className="bg-surface/95 backdrop-blur rounded-xl shadow-modal p-3 w-[220px]">
          <PriorityBadge priority="HIGH" />
          <div className="text-sm font-semibold text-ink-900 mt-2">
            Send weekly report
          </div>
          <div className="flex items-center justify-between mt-2.5">
            <Avatar member="maya" size={22} />
            <DueDate value="Fri, May 23" state="normal" />
          </div>
        </div>
      </div>

      <div
        className="hidden lg:block absolute right-[8%] top-[12%] rotate-[6deg] anim-fade"
        style={{ animationDelay: ".2s" }}
      >
        <div className="bg-surface/95 backdrop-blur rounded-xl shadow-modal p-3 w-[220px]">
          <PriorityBadge priority="URGENT" />
          <div className="text-sm font-semibold text-ink-900 mt-2">
            Design homepage mockup
          </div>
          <div className="mt-2.5">
            <div className="flex items-center justify-between text-[11px] text-ink-500 mb-1">
              <span>Checklist</span>
              <span className="font-semibold">2/5</span>
            </div>
            <div className="h-1.5 bg-ink-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600"
                style={{ width: "40%" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div
        className="hidden lg:block absolute right-[14%] bottom-[14%] rotate-[-4deg] anim-fade"
        style={{ animationDelay: ".3s" }}
      >
        <div className="bg-surface/95 backdrop-blur rounded-xl shadow-modal p-3 w-[200px]">
          <div className="text-[10px] font-bold tracking-wider text-emerald-500">
            DONE THIS WEEK
          </div>
          <div className="text-2xl font-bold text-ink-900 mt-1">7</div>
          <div className="text-xs text-ink-500 mt-1">across 3 boards</div>
        </div>
      </div>

      {/* Auth card slot */}
      <div className="relative w-full max-w-[420px] anim-fade">{children}</div>
    </div>
  );
}
