import { api, unwrap } from '@/lib/api';
import type { Filters } from '@/lib/filters';
import { Pagination } from './Pagination';
import { TicketCard } from './TicketCard';

export async function TicketList({ filters }: { filters: Filters }) {
  const { q, status, page } = filters;
  const { items, total, pageSize } = await unwrap(
    api.GET('/tickets', {
      params: { query: { page, status, q: q || undefined } },
    }),
  );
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
