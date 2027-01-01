import { api, unwrap } from '@/lib/api';
import { priorityLabels, statusLabels } from '@/lib/ticket';
import { requirePermission } from '@/lib/user';

function Counts({
  title,
  labels,
  counts,
}: {
  title: string;
  labels: Record<string, string>;
  counts: Record<string, number>;
}) {
  return (
    <>
      <h2>{title}</h2>
      <dl className="stats">
        {Object.entries(labels).map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{counts[key]}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export async function StatsPanel() {
  // Перевірка поруч із даними: макет міг би не виконатися повторно
  await requirePermission('stats:read');
  const stats = await unwrap(api.GET('/stats'));
  return (
    <>
      <p>Усього заявок: {stats.total}</p>
      <Counts title="За станом" labels={statusLabels} counts={stats.byStatus} />
      <Counts
        title="За пріоритетом"
        labels={priorityLabels}
        counts={stats.byPriority}
      />
    </>
  );
}
