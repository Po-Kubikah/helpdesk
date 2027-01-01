'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { canChangeStatus, type User } from '@/lib/access';
import { formatDate } from '@/lib/format';
import { useTicketLive } from '@/lib/live';
import { ticketQueries } from '@/lib/queries';
import { priorityLabels } from '@/lib/ticket';
import { StatusActions } from './StatusActions';
import { StatusBadge } from './StatusBadge';

interface Props {
  ticketId: number;
  user: User;
}

// Заявку вже поклав у кеш сервер, тому дані є з першої миті
export function TicketDetails({ ticketId, user }: Props) {
  const { data: ticket, error } = useSuspenseQuery(
    ticketQueries.detail(ticketId),
  );
  const isLive = useTicketLive(ticketId);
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
      {canChangeStatus(user, ticket) && <StatusActions ticket={ticket} />}
      {/* Дані вже показано, а оновити їх не вдалося: заявку могли видалити */}
      {error && (
        <p className="error" role="alert">
          {error.message}
        </p>
      )}
      <p className="meta" role="status">
        {isLive ? 'Зміни з’являються самі.' : 'Встановлюємо зв’язок…'}
      </p>
    </>
  );
}
