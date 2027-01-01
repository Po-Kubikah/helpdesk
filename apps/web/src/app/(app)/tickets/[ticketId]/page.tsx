import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate } from '@/lib/format';
import { getTicket } from '@/lib/mock';
import { priorityLabels } from '@/lib/ticket';

// params у Next.js 16 це Promise, тому без await не обійтися
type Props = { params: Promise<{ ticketId: string }> };

async function load(params: Props['params']) {
  const { ticketId } = await params;
  const ticket = /^\d+$/.test(ticketId) && (await getTicket(Number(ticketId)));
  return ticket || notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await load(params)).title };
}

export default async function TicketPage({ params }: Props) {
  const ticket = await load(params);
  return (
    <>
      <p>
        <Link href="/tickets">До списку заявок</Link>
      </p>
      <h1>{ticket.title}</h1>
      <p className="meta">
        <StatusBadge status={ticket.status} />
        <span>Пріоритет: {priorityLabels[ticket.priority].toLowerCase()}</span>
        <time dateTime={ticket.createdAt}>{formatDate(ticket.createdAt)}</time>
        {ticket.tags.length > 0 && <span>Теги: {ticket.tags.join(', ')}</span>}
      </p>
      <p>{ticket.description ?? 'Опису немає.'}</p>
    </>
  );
}
