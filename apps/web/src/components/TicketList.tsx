'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import type { Filters } from '@/lib/filters';
import { ticketQueries } from '@/lib/queries';
import { Pagination } from './Pagination';
import { TicketCard } from './TicketCard';

export function TicketList({ filters }: { filters: Filters }) {
  const { data } = useSuspenseQuery(ticketQueries.list(filters));
  const { items, total, pageSize } = data;
  if (items.length === 0) {
    return <p>За цими умовами заявок немає. Змініть пошук або стан.</p>;
  }
  return (
    <>
      <ul className="ticket-list">
        {items.map((ticket) => (
          <li key={ticket.id}>
            <TicketCard ticket={ticket} />
          </li>
        ))}
      </ul>
      <Pagination filters={filters} pages={Math.ceil(total / pageSize)} />
    </>
  );
}
