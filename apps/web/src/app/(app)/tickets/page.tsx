import type { Metadata } from 'next';
import { TicketCard } from '@/components/TicketCard';
import { getTickets } from '@/lib/mock';

export const metadata: Metadata = { title: 'Заявки' };

export default async function TicketsPage() {
  const tickets = await getTickets();
  return (
    <>
      <h1>Заявки</h1>
      <ul className="ticket-list">
        {tickets.map((ticket) => (
          <li key={ticket.id}>
            <TicketCard ticket={ticket} />
          </li>
        ))}
      </ul>
    </>
  );
}
