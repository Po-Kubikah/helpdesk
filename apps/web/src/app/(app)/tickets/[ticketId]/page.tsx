import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Comments } from '@/components/Comments';
import { StatusBadge } from '@/components/StatusBadge';
import { api, ApiError, unwrap } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { priorityLabels } from '@/lib/ticket';

// params у Next.js 16 це Promise, тому без await не обійтися
type Props = { params: Promise<{ ticketId: string }> };

// cache: generateMetadata і сторінка разом роблять один запит, а не два
const getTicket = cache(async (id: string) => {
  if (!/^\d+$/.test(id)) notFound();
  try {
    return await unwrap(
      api.GET('/tickets/{ticketId}', {
        params: { path: { ticketId: Number(id) } },
      }),
    );
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) {
      notFound();
    }
    throw error; // решту покаже error.tsx
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getTicket((await params).ticketId)).title };
}

export default async function TicketPage({ params }: Props) {
  const ticket = await getTicket((await params).ticketId);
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
      <Comments ticketId={ticket.id} />
    </>
  );
}
