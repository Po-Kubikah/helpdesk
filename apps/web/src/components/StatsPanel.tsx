import { getStats } from '@/lib/stats';
import { statusLabels, type TicketStatus } from '@/lib/ticket';

export async function StatsPanel() {
  const stats = await getStats();
  return (
    <dl className="stats">
      {Object.entries(stats.byStatus).map(([status, count]) => (
        <div key={status}>
          <dt>{statusLabels[status as TicketStatus]}</dt>
          <dd>{count}</dd>
        </div>
      ))}
    </dl>
  );
}
