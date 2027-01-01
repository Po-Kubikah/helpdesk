'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { formatDate } from '@/lib/format';
import { ticketQueries } from '@/lib/queries';
import { priorityLabels } from '@/lib/ticket';
import { StatusActions } from './StatusActions';
import { StatusBadge } from './StatusBadge';

// Заявку вже поклав у кеш сервер, тому дані є з першої миті
export function TicketDetails({ ticketId }: { ticketId: number }) {
  const { data: ticket } = useSuspenseQuery(ticketQueries.detail(ticketId));
  return (
    <>
      <h1>{ticket.title}</h1>
      <p className="meta">
        <StatusBadge status={ticket.status} />
        <span>Пріоритет: {priorityLabels[ticket.priority].toLowerCase()}</span>
        <time dateTime={ticket.createdAt}>{formatDate(ticket.createdAt)}</time>
        {ticket.tags.length > 0 && <span>Теги: {ticket.tags.join(', ')}</span>}
      </p>
      <p>{ticket.description ?? 'Опису немає.'}</p>
      <StatusActions ticket={ticket} />
    </>
  );
}
