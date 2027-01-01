import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Skeleton } from '@/components/Skeleton';
import { StatsPanel } from '@/components/StatsPanel';
import { TicketFilters } from '@/components/TicketFilters';
import { TicketList } from '@/components/TicketList';
import { filtersSchema, ticketsHref } from '@/lib/filters';
import { ticketQueries } from '@/lib/queries';
import { getQueryClient } from '@/lib/query-client';
import { refreshStats } from './actions';

export const metadata: Metadata = { title: 'Заявки' };

type Props = { searchParams: Promise<Record<string, string | string[]>> };

async function Tickets({ searchParams }: Props) {
  const filters = filtersSchema.parse(await searchParams);
  // Сервер наповнює кеш, браузер отримує його разом зі сторінкою.
  // fetchQuery, а не prefetchQuery: помилка має дійти до error.tsx
  const client = getQueryClient();
  await client.fetchQuery(ticketQueries.list(filters));
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <TicketFilters key={ticketsHref(filters)} filters={filters} />
      <TicketList filters={filters} />
    </HydrationBoundary>
  );
}

export default function TicketsPage({ searchParams }: Props) {
  return (
    <>
      <h1>Заявки</h1>
      <Suspense fallback={<Skeleton rows={1} label="Рахуємо заявки" />}>
        <StatsPanel />
      </Suspense>
      <div className="actions">
        <Link href="/tickets/new">Нова заявка</Link>
        <a href="/api/export">Завантажити CSV</a>
        <form action={refreshStats}>
          <button type="submit">Оновити статистику</button>
        </form>
      </div>
      <Suspense fallback={<Skeleton rows={3} label="Завантажуємо заявки" />}>
        <Tickets searchParams={searchParams} />
      </Suspense>
    </>
  );
}
