import { redirect } from "next/navigation";
import { I } from "@/components/icons";
import { CreateWorkspaceButton } from "@/components/layout/CreateWorkspaceButton";
import { StatCard } from "@/components/dashboard/StatCard";
import { TaskRow } from "@/components/dashboard/TaskRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCurrentUser } from "@/lib/auth";
import {
  getCardsAssignedToUser,
  getRecentlyUpdatedCardsForUser,
  getUserCardStats,
} from "@/lib/data/cards";
import { getUserWorkspaces } from "@/lib/data/workspaces";
import Link from "next/link";

function greetingFor(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const TODAY_FMT = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [cards, stats, recent, workspaces] = await Promise.all([
    getCardsAssignedToUser(user.id),
    getUserCardStats(user.id),
    getRecentlyUpdatedCardsForUser(user.id, { sinceDays: 7, limit: 6 }),
    getUserWorkspaces(user.id),
  ]);
  const now = new Date();

  // First run: a brand-new user has no workspace yet. The nav, boards, notes,
  // etc. all hang off a workspace, so guide them to create one before anything
  // else (the rest of the dashboard would just show empty zeros).
  if (workspaces.length === 0) {
    return (
      <main className="flex-1 overflow-auto">
        <div className="max-w-[640px] mx-auto px-5 sm:px-8 py-16">
          <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight">
            {greetingFor(now.getHours())}, {user.name} 👋
          </h1>
          <p className="text-sm text-ink-500 mt-1">
            Welcome to Comniwork. Let&apos;s get you set up.
          </p>
          <EmptyState
            className="mt-8"
            icon={<I.Briefcase size={20} />}
            title="Create your first workspace"
            description="Workspaces hold your boards, cards, notes, and team. You need one before you can create boards or invite teammates — everything starts here."
            action={<CreateWorkspaceButton>Create workspace</CreateWorkspaceButton>}
          />
        </div>
      </main>
    );
  }

  const firstWorkspace = workspaces[0];
  const newTaskHref = firstWorkspace
    ? `/${firstWorkspace.slug}/boards`
    : "/dashboard";
  const calendarHref = firstWorkspace
    ? `/${firstWorkspace.slug}/calendar`
    : "/dashboard";

  const overdue = cards.filter((c) => c.dueState === "overdue");
  const dueThisWeek = cards
    .filter((c) => c.dueState === "today" || c.dueState === "normal")
    .slice(0, 5);
  const open = cards.filter((c) => c.dueState !== "done");

  const greeting = greetingFor(now.getHours());
  const todayLabel = TODAY_FMT.format(now);

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8">
        {/* Greeting */}
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight">
              {greeting}, {user.name} <span className="inline-block">👋</span>
            </h1>
            <p className="text-sm text-ink-500 mt-1">
              {todayLabel} · You have{" "}
              <strong className="text-ink-900">{stats.dueToday}</strong>{" "}
              task{stats.dueToday === 1 ? "" : "s"} due today
            </p>
          </div>
          <Link
            href={newTaskHref}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg px-3.5 py-2 shadow-card"
          >
            <I.Plus size={16} /> New Task
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-7">
          <StatCard
            label="Total Tasks"
            value={String(stats.total)}
            icon={<I.Inbox size={18} className="text-ink-400" />}
          />
          <StatCard
            label="Due Today"
            value={String(stats.dueToday)}
            accent="text-amber-500"
            icon={<I.Clock size={18} className="text-amber-500" />}
          />
          <StatCard
            label="Overdue"
            value={String(stats.overdue)}
            tint="bg-rose-500/[.06] border-rose-500/30"
            accent="text-rose-500"
            icon={<I.AlertTri size={18} className="text-rose-500" />}
          />
          <StatCard
            label="Done This Week"
            value={String(stats.doneThisWeek)}
            tint="bg-emerald-500/[.06] border-emerald-500/30"
            accent="text-emerald-600"
            icon={<I.Check size={18} className="text-emerald-600" />}
          />
        </div>

        {/* Overdue */}
        {overdue.length > 0 && (
          <section className="mt-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-ink-800 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                Overdue
                <span className="text-ink-400 font-medium">
                  {overdue.length}
                </span>
              </h2>
            </div>
            <div className="bg-surface border border-rose-500/30 rounded-xl shadow-card overflow-hidden">
              <div className="border-l-4 border-rose-500">
                {overdue.map((c) => (
                  <TaskRow key={c.id} card={c} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* My Tasks (open) */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-ink-800 flex items-center gap-2">
              My Tasks{" "}
              <span className="text-ink-400 font-medium">{open.length}</span>
            </h2>
            <Link
              href={newTaskHref}
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>
          {open.length > 0 ? (
            <div className="bg-surface border border-ink-200 rounded-xl shadow-card overflow-hidden divide-y divide-ink-100">
              {open.map((c) => (
                <TaskRow key={c.id} card={c} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<I.Check size={20} />}
              title="You're all caught up"
              description="No open tasks are assigned to you right now. New assignments will show up here."
            />
          )}
        </section>

        {/* Due This Week */}
        {dueThisWeek.length > 0 && (
          <section className="mt-8 mb-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-ink-800 flex items-center gap-2">
                Due This Week{" "}
                <span className="text-ink-400 font-medium">
                  {dueThisWeek.length}
                </span>
              </h2>
              <Link
                href={calendarHref}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                View calendar →
              </Link>
            </div>
            <div className="bg-surface border border-ink-200 rounded-xl shadow-card overflow-hidden divide-y divide-ink-100">
              {dueThisWeek.map((c) => (
                <TaskRow key={c.id} card={c} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Updated */}
        {recent.length > 0 && (
          <section className="mt-8 mb-8">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-ink-800 flex items-center gap-2">
                Recently Updated{" "}
                <span className="text-ink-400 font-medium">
                  {recent.length}
                </span>
              </h2>
              <span className="text-xs text-ink-400">Last 7 days</span>
            </div>
            <div className="bg-surface border border-ink-200 rounded-xl shadow-card overflow-hidden divide-y divide-ink-100">
              {recent.map((c) => (
                <TaskRow key={c.id} card={c} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
