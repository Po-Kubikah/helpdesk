import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { priorityLabels, type Ticket } from '@/lib/ticket';
import { StatusBadge } from './StatusBadge';

export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <article className="card">
      <h2>
        <Link href={`/tickets/${ticket.id}`}>{ticket.title}</Link>
      </h2>
      <p className="meta">
        <StatusBadge status={ticket.status} />
        <span>Пріоритет: {priorityLabels[ticket.priority].toLowerCase()}</span>
        <time dateTime={ticket.createdAt}>{formatDate(ticket.createdAt)}</time>
      </p>
    </article>
  );
}
