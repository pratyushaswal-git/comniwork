import { I } from "@/components/icons";
import { StatCard } from "@/components/dashboard/StatCard";
import { TaskRow } from "@/components/dashboard/TaskRow";
import { ALL_CARDS, CURRENT_USER } from "@/lib/mock-data";

export default function DashboardPage() {
  const today = "Wednesday, May 21";
  const myTasks = ALL_CARDS.filter((c) => c.assignees.includes(CURRENT_USER.id));
  const overdue = ALL_CARDS.filter((c) => c.dueState === "overdue");
  const dueWeek = ALL_CARDS.filter(
    (c) => c.dueState === "today" || c.dueState === "normal",
  ).slice(0, 3);

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8">
        {/* Greeting */}
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight">
              Good morning, {CURRENT_USER.name}{" "}
              <span className="inline-block">👋</span>
            </h1>
            <p className="text-sm text-ink-500 mt-1">
              {today} · You have{" "}
              <strong className="text-ink-900">3</strong> tasks due today
            </p>
          </div>
          <button className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg px-3.5 py-2 shadow-card">
            <I.Plus size={16} /> New Task
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-7">
          <StatCard
            label="Total Tasks"
            value="12"
            icon={<I.Inbox size={18} className="text-ink-400" />}
          />
          <StatCard
            label="Due Today"
            value="3"
            accent="text-amber-500"
            icon={<I.Clock size={18} className="text-amber-500" />}
          />
          <StatCard
            label="Overdue"
            value="1"
            tint="bg-rose-500/[.06] border-rose-500/30"
            accent="text-rose-500"
            icon={<I.AlertTri size={18} className="text-rose-500" />}
          />
          <StatCard
            label="Done This Week"
            value="7"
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
            <div className="bg-white border border-rose-500/30 rounded-xl shadow-card overflow-hidden">
              <div className="border-l-4 border-rose-500">
                {overdue.map((c) => (
                  <TaskRow key={c.id} card={c} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* My Tasks */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-ink-800 flex items-center gap-2">
              My Tasks{" "}
              <span className="text-ink-400 font-medium">{myTasks.length}</span>
            </h2>
            <button className="text-xs font-medium text-indigo-600 hover:underline">
              View all
            </button>
          </div>
          <div className="bg-white border border-ink-200 rounded-xl shadow-card overflow-hidden divide-y divide-ink-100">
            {myTasks.map((c) => (
              <TaskRow key={c.id} card={c} />
            ))}
          </div>
        </section>

        {/* Due This Week */}
        <section className="mt-8 mb-8">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-ink-800 flex items-center gap-2">
              Due This Week{" "}
              <span className="text-ink-400 font-medium">{dueWeek.length}</span>
            </h2>
            <button className="text-xs font-medium text-indigo-600 hover:underline">
              View calendar →
            </button>
          </div>
          <div className="bg-white border border-ink-200 rounded-xl shadow-card overflow-hidden divide-y divide-ink-100">
            {dueWeek.map((c) => (
              <TaskRow key={c.id} card={c} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
