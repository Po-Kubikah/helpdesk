import { api, unwrap } from '@/lib/api';
import { statusLabels, type TicketStatus } from '@/lib/ticket';

export async function StatsPanel() {
  // Без use cache: відповідь залежить від того, хто питає
  const { byStatus } = await unwrap(api.GET('/stats'));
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
