interface Stat {
  value: string;
  label: string;
}

interface StatBlockProps {
  stats: Stat[];
}

export function StatBlock({ stats }: StatBlockProps) {
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl border border-ink-200 bg-surface p-5 text-center shadow-card"
        >
          <dt className="order-2 mt-1 text-xs font-medium uppercase tracking-wide text-ink-500">
            {s.label}
          </dt>
          <dd className="order-1 text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
