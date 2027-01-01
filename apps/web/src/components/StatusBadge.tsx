import { statusLabels, type TicketStatus } from '@/lib/ticket';

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={`badge badge-${status}`}>{statusLabels[status]}</span>
  );
}
