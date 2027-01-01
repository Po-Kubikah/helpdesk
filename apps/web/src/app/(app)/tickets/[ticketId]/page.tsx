import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Comments } from '@/components/Comments';
import { TicketDetails } from '@/components/TicketDetails';
import { ApiError } from '@/lib/api';
import { ticketQueries } from '@/lib/queries';
import { getQueryClient } from '@/lib/query-client';
import { requireUser } from '@/lib/user';

// params у Next.js 16 це Promise, тому без await не обійтися
type Props = { params: Promise<{ ticketId: string }> };

// cache: generateMetadata і сторінка разом роблять один запит, а не два
const loadTicket = cache(async (id: string) => {
  if (!/^\d+$/.test(id)) notFound();
  const client = getQueryClient();
  try {
    const ticket = await client.fetchQuery(ticketQueries.detail(Number(id)));
    return { ticket, client };
  } catch (error) {
    if (error instanceof ApiError && [400, 404].includes(error.status)) {
      notFound();
    }
    throw error; // решту покаже error.tsx
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ticket } = await loadTicket((await params).ticketId);
  return { title: ticket.title };
}

export default async function TicketPage({ params }: Props) {
  const user = await requireUser();
  const { ticket, client } = await loadTicket((await params).ticketId);
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <p>
        <Link href="/tickets">До списку заявок</Link>
      </p>
      <TicketDetails ticketId={ticket.id} user={user} />
      <Comments ticketId={ticket.id} />
    </HydrationBoundary>
  );
}
