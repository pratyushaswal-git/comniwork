"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { I, type IconComponent } from "@/components/icons";
import type { WorkspaceLite } from "@/lib/data/workspaces";

interface NavTabProps {
  icon: IconComponent;
  label: string;
  active?: boolean;
  badge?: boolean;
  href?: string;
  onClick?: () => void;
}

function NavTab({ icon: Icon, label, active, badge, href, onClick }: NavTabProps) {
  const cls = `flex flex-col items-center gap-1 px-2 py-1.5 flex-1 relative ${
    active ? "text-indigo-600" : "text-ink-500"
  }`;
  const inner: ReactNode = (
    <>
      <div className="relative">
        <Icon size={20} />
        {badge && (
          <span className="absolute -top-0.5 -right-1.5 bg-rose-500 w-2 h-2 rounded-full ring-2 ring-white" />
        )}
      </div>
      <span className="text-[10px] font-semibold">{label}</span>
      {active && (
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-indigo-600 rounded-full" />
      )}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function MobileNav({
  workspaces,
  onNotifClick,
}: {
  workspaces: WorkspaceLite[];
  onNotifClick: () => void;
}) {
  const pathname = usePathname();
  const slugFromPath = pathname.split("/")[1];
  const activeWorkspace =
    workspaces.find((w) => w.slug === slugFromPath) ?? workspaces[0] ?? null;
  const wsSlug = activeWorkspace?.slug;

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-ink-200 flex items-stretch justify-around pb-5 pt-1.5 shadow-softUp">
      <NavTab
        icon={I.Home}
        label="Home"
        href="/dashboard"
        active={pathname === "/dashboard"}
      />
      <NavTab
        icon={I.Board}
        label="Boards"
        href={wsSlug ? `/${wsSlug}/boards` : "#"}
        active={pathname.includes("/boards")}
      />
      <NavTab
        icon={I.Notes}
        label="Notes"
        href={wsSlug ? `/${wsSlug}/notes` : "#"}
        active={pathname.includes("/notes")}
      />
      <NavTab icon={I.Bell} label="Notifs" badge onClick={onNotifClick} />
      <NavTab icon={I.User} label="Profile" onClick={() => {}} />
    </nav>
  );
}
