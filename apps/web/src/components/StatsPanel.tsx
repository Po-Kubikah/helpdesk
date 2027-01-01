import { connection } from 'next/server';
import { getStats } from '@/lib/stats';
import { statusLabels, type TicketStatus } from '@/lib/ticket';

export async function StatsPanel() {
  await connection(); // під час збірки API ще не працює
  const { byStatus } = await getStats();
  return (
    <dl className="stats">
      {Object.entries(statusLabels).map(([status, label]) => (
        <div key={status}>
          <dt>{label}</dt>
          <dd>{byStatus[status as TicketStatus]}</dd>
        </div>
      ))}
    </dl>
  );
}
